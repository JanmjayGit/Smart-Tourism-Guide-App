# VayGo · Smart Tourism Guide API

VayGo gives travelers one place to find attractions, check events and weather, compare hotels, and locate emergency services. This Spring Boot backend serves the VayGo web app. It also manages accounts, favorites, reviews, room bookings, community submissions, and notifications.

**Start here** · [Local setup](#local-setup) · [API examples](#api-examples) · [Tests and packaging](#tests-and-packaging) · [Project layout](#project-layout) · [Troubleshooting](#troubleshooting)

## Local setup

Use a JDK 21 installation and the included Maven wrapper. The project targets Java 21 and Spring Boot 3.4.2. The wrapper downloads Maven 3.9.12 on first use.

The commands below use Bash or Zsh, Docker for PostgreSQL and Redis, and OpenSSL to generate a local signing key. The HTTP examples use `curl` and `jq`. If you already run PostgreSQL and Redis, skip the container commands and adjust the connection settings. On Windows, use `mvnw.cmd` in place of `./mvnw`.

From the repository root, enter the backend directory. Run subsequent backend commands there.

```sh
cd Smart-Tourism-Guide-App-backend
java -version
./mvnw -version
```

### 1. Start local services

These containers listen only on the local machine. The PostgreSQL volume keeps your data between restarts. Use the example password only for this local database.

```sh
docker run -d --name vaygo-postgres \
  -p 127.0.0.1:5432:5432 \
  -e POSTGRES_DB=vaygo -e POSTGRES_USER=vaygo \
  -e POSTGRES_PASSWORD=vaygo_local \
  -v vaygo-pgdata:/var/lib/postgresql/data postgres:16

docker run -d --name vaygo-redis -p 127.0.0.1:6379:6379 redis:7-alpine

docker exec vaygo-postgres pg_isready -U vaygo -d vaygo
docker exec vaygo-redis redis-cli ping
```

Wait for `accepting connections` and `PONG`. If the containers already exist, restart them with `docker start vaygo-postgres vaygo-redis`.

### 2. Configure the application

Export these variables in the terminal where you will run Maven. Spring reads them through [application.properties](src/main/resources/application.properties). A standalone `.env` file is not loaded automatically.

```sh
export DB_URL='jdbc:postgresql://localhost:5432/vaygo'
export DB_USERNAME='vaygo'
export DB_PASSWORD='vaygo_local'
export REDIS_HOST='localhost'
export REDIS_PORT='6379'
export REDIS_PASSWORD=''
export SPRING_DATA_REDIS_SSL_ENABLED=false

export JWT_SECRET="$(openssl rand -base64 32)"
export FRONTEND_URL='http://localhost:5173'
export WEATHER_BASE_URL='https://api.openweathermap.org/data/2.5'
export WEATHER_API_KEY='replace-with-openweather-key'
export BREVO_USERNAME='replace-with-smtp-login'
export BREVO_PASSWORD='replace-with-smtp-key'
export BREVO_EMAIL='sender@example.com'
```

| Setting | Purpose |
| --- | --- |
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | PostgreSQL JDBC connection and credentials. The active driver is PostgreSQL. |
| `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD` | Redis cache connection. An empty password matches the local container. |
| `SPRING_DATA_REDIS_SSL_ENABLED` | Defaults to `true` in the project. The local Redis container uses plain TCP, so the example overrides it. |
| `JWT_SECRET` | Base64-encoded signing key for HS256. Keep it stable across restarts to retain valid sessions. Tokens expire after 24 hours. |
| `FRONTEND_URL` | Web app origin used to construct password-reset links. |
| `WEATHER_BASE_URL`, `WEATHER_API_KEY` | OpenWeather base URL and API key. The service appends `/weather`. |
| `BREVO_USERNAME`, `BREVO_PASSWORD`, `BREVO_EMAIL` | Brevo SMTP login, SMTP key, and sender address for mail delivery. |

Placeholders let you configure the app before connecting external services. Weather requests and email delivery need valid provider credentials. Keep real secrets outside version control.

### 3. Initialize the database and run

The default Hibernate setting is `validate`. It checks an existing schema and will fail against an empty database. **Only for a new, disposable local database**, start once with a per-command override so Hibernate can create the mapped tables.

```sh
SPRING_JPA_HIBERNATE_DDL_AUTO=update ./mvnw spring-boot:run
```

After the first successful start, stop the process with Ctrl+C and run normally. Use this command directly if the schema already exists.

```sh
./mvnw spring-boot:run
```

The API listens at `http://localhost:8080`. A new database has no tourism listings. [hotel_migration.sql](hotel_migration.sql) moves existing hotel records from the places table. It assumes existing tables and data and is unnecessary for a fresh installation.

### 4. Connect the frontend

In a second terminal, from the backend directory, point the Vite app at your local API. This overrides any hosted API URL for this run.

```sh
cd ../smart-tourism-frontend
npm install
VITE_BASE_URL=http://localhost:8080 npm run dev
```

Open `http://localhost:5173`. The WebSocket configuration allows this exact development origin.

## API examples

Run the examples in a separate terminal while the server is running. Keep `API` and `TOKEN` in the same shell.

### Browse public data

```sh
API=http://localhost:8080/api
curl -fsS "$API/events/past?page=0&size=5" | jq '{totalElements, content}'
curl -fsS "$API/hotels/search?city=Jaipur&maxPrice=5000&page=0&size=10" | jq .
curl -fsS "$API/emergency" | jq .
```

The first request is a quick setup check. An empty database should return `totalElements` of `0` and an empty `content` array. Page numbers start at zero. Past events are verified, non-deleted entries that ended before today, sorted by most recent end date. Single-day entries use the event date.

### Create a local account and view bookings

Run signup once with a unique username and email. Use a test password you do not use elsewhere.

```sh
curl -fsS "$API/auth/signup" -H 'Content-Type: application/json' \
  -d '{"username":"demo_traveler","email":"demo@example.com","password":"LocalDemo-42!"}'

TOKEN=$(curl -fsS "$API/auth/signin" -H 'Content-Type: application/json' \
  -d '{"username":"demo_traveler","password":"LocalDemo-42!"}' | jq -er '.token')

curl -fsS "$API/bookings/my" -H "Authorization: Bearer $TOKEN" | jq .
```

### Other useful routes

| Method and path | Purpose | Access |
| --- | --- | --- |
| `GET /api/places` | Browse places | Public |
| `GET /api/events/upcoming` | List upcoming events | Public |
| `GET /api/events/current` | List events running today | Public |
| `GET /api/weather/city/Jaipur` | Fetch weather for a city | Public, requires a configured provider |
| `GET /api/favorites` | Retrieve saved places | Signed in |
| `POST /api/events/submit` | Submit an event for review | Signed in |
| `GET /api/events/my` | Review your event submissions | Signed in |
| `/api/admin/**` | Manage listings and moderate submissions | Administrator |

See [API.md](API.md) for additional examples. The [controllers](src/main/java/SmartTourismGuide/app/controller) define the current routes and request parameters.

### Real-time notifications

Sign in first. Connect a SockJS client to `http://localhost:8080/ws?token=<JWT>` with the URL-encoded token from the sign-in response. The handshake interceptor rejects missing or invalid tokens. Keep connection URLs out of logs and screenshots.

Use STOMP for messaging. The application prefix is `/app`. Broadcast destinations use `/topic`, including `/topic/location/jaipur`. Personal messages use `/user/queue/personal`. See [WebSocket.md](WebSocket.md) and [WebSocketConfig.java](src/main/java/SmartTourismGuide/app/config/WebSocketConfig.java).

## Tests and packaging

The Spring context test uses the application configuration. Run it with the environment above and an initialized **test database**. The application enables scheduling, so avoid pointing local tests at production.

```sh
./mvnw test
./mvnw clean package
java -jar target/Smart-Tourism-Guide-App-0.0.1-SNAPSHOT.jar
```

Stop any existing server on port 8080 before starting the JAR. To compile and package without running tests, use `./mvnw package -DskipTests`. To build the included container image, use `docker build -t vaygo-api:local .` from this directory. A containerized API needs database and Redis addresses reachable from inside its container.

When finished with the local services, run `docker stop vaygo-postgres vaygo-redis`.

## Project layout

```text
Smart-Tourism-Guide-App-backend/
├── pom.xml                       Maven dependencies and build plugins
├── mvnw, mvnw.cmd, .mvn/         Maven wrapper
├── Dockerfile                    Multi-stage Java 21 image
├── API.md, WebSocket.md          REST and messaging notes
├── hotel_migration.sql           Legacy hotel data migration
└── src/
    ├── main/
    │   ├── java/SmartTourismGuide/app/
    │   │   ├── SmartTourismGuideAppApplication.java
    │   │   ├── config/           Security, Redis, HTTP client and WebSockets
    │   │   ├── controller/       HTTP routes and request validation
    │   │   ├── dto/              Request, response and update objects
    │   │   ├── entity/, enums/   Database models and allowed values
    │   │   ├── mapper/           Conversion between entities and DTOs
    │   │   ├── repository/       Spring Data JPA queries
    │   │   ├── service/          Interfaces and impl/ business logic
    │   │   ├── security/         JWT handling and user authentication
    │   │   └── exceptions/       Application errors and handlers
    │   └── resources/application.properties
    └── test/java/                Spring Boot tests
```

To trace a feature, follow its domain name across layers. For example, `EventController` calls `EventService`, implemented by `EventServiceImpl`. `EventRepository` queries the database, and `EventMapper` converts entities to data transfer objects (DTOs) for the API.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| `Could not resolve placeholder` | Export the named variable in the same terminal or IDE run configuration that starts Spring. |
| `Schema-validation: missing table` | Verify the database name. For a fresh local database, follow the one-time initialization step. |
| Redis handshake or connection failure | Check host, port, password, and whether the server expects TLS. |
| `401` or `403` | Sign in again, check the Bearer header, and confirm the account has the required role. |
| The UI shows different data from local curl requests | Check `VITE_BASE_URL` and restart Vite. A hosted backend can have different data and routes. |
| `Permission denied: ./mvnw` | Run `chmod +x mvnw` in the backend directory. |

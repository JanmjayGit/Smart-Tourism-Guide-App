# VayGo backend

VayGo brings place discovery, events, hotel reservations, local weather and emergency contacts into one travel guide. The Spring Boot API also handles accounts, favorites, reviews, community submissions, moderation and notifications. MySQL holds application data. Redis speeds up public catalog reads while booking decisions use the database.

## Run locally

Use JDK 21, MySQL 8, Redis and the included Maven wrapper. Run these commands from this directory. Use a dedicated development database because Hibernate updates the schema at startup.

Start a local Redis instance in a separate terminal. Skip this step when using a managed instance.

```sh
redis-server --bind 127.0.0.1 --port 6379
```

Set the MySQL credentials for a local account with permission to create the development database and tables. The following commands use an interactive MySQL password prompt and a hidden shell prompt for the application password.

```sh
export SPRING_DATASOURCE_USERNAME=vaygo
mysql -u "$SPRING_DATASOURCE_USERNAME" -p -e 'CREATE DATABASE IF NOT EXISTS vaygo CHARACTER SET utf8mb4;'
printf 'Application database password: '
read -rs SPRING_DATASOURCE_PASSWORD
export SPRING_DATASOURCE_PASSWORD
export SPRING_DATASOURCE_URL='jdbc:mysql://127.0.0.1:3306/vaygo'
export REDIS_HOST=127.0.0.1 REDIS_PORT=6379 REDIS_PASSWORD=''
export SPRING_DATA_REDIS_SSL_ENABLED=false
export JWT_SECRET="$(openssl rand -base64 64 | tr -d '\n')"
export FRONTEND_URL=http://localhost:5173
export WEATHER_BASE_URL=https://api.openweathermap.org/data/2.5
export WEATHER_API_KEY="${WEATHER_API_KEY:-}"
export BREVO_USERNAME="${BREVO_USERNAME:-}" BREVO_PASSWORD="${BREVO_PASSWORD:-}"
export BREVO_EMAIL="${BREVO_EMAIL:-}"
./mvnw spring-boot:run
```

The API listens on port 8080. Set the frontend's `VITE_BASE_URL` to `http://localhost:8080`. Keep the same Base64 JWT secret across restarts to preserve sessions. The example generates a new one each time it runs. Set a valid weather key and Brevo SMTP credentials with a verified sender for live weather and email workflows. Keep secrets outside version control. The TLS override above is for local plaintext Redis only.

## Try the API

```sh
curl -fsS 'http://localhost:8080/api/places?page=0&size=10'
curl -fsS 'http://localhost:8080/api/events/past?page=0&size=10'
curl -fsS 'http://localhost:8080/api/hotels/search?city=Delhi&size=5'
```

Pages start at zero. An empty database returns empty lists. Use an ID from a populated response to request a detail, for example `GET /api/places/42`. For protected requests, send the signed-in user's token in the `Authorization: Bearer <token>` header.

## Tests and packaging

```sh
./mvnw test
./mvnw package
```

Tests use H2. See [Catalog caching](CACHING.md) for the additional Redis integration test command, TTLs, key format, invalidation and outage behavior. Use a disposable Redis instance for those tests. The packaged JAR is under `target/`.

## Project layout

Application code lives in `src/main/java/SmartTourismGuide/app/`.

| Directory | Responsibility |
| --- | --- |
| controller | HTTP routes and request parameters |
| dto, mapper | Request and response types and conversions |
| service, service/impl | Business operations and implementations |
| entity, repository | JPA models and database access |
| config, security | Application integrations, access rules and JWT authentication |
| cache | Public catalog caching and change listeners |
| exceptions, enums | Shared errors and domain values |

Configuration lives in `src/main/resources/application.properties`. Tests and their isolated settings live under `src/test/`. See [API notes](API.md) and [WebSocket notes](WebSocket.md) for additional workflows.

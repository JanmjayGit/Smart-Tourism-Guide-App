# VayGo · Smart Tourism Guide

VayGo helps travelers plan a trip across India. They can find places to visit, check local events and weather, compare hotels, and book a room. A map and emergency directory help them find nearby services during the trip.

**[Try VayGo](https://vaygoapp.vercel.app/)** · [Run locally](#run-locally) · [Explore the code](#explore-the-code)

## What you can do

| Who | What to try |
| --- | --- |
| Visitors | Search for a city, browse upcoming and past events, or find emergency contacts on the map. |
| Travelers with an account | Save places, write reviews, book rooms, and track bookings and submissions on the dashboard. |
| Administrators | Approve community submissions, manage listings, moderate reviews, and send notifications. |

## How it works

- **Frontend** — React 19, Vite and Tailwind CSS. The landing page loads its Three.js globe separately and respects reduced-motion preferences.
- **Backend** — Java 21 and Spring Boot 3.4. Spring Security checks JWTs and restricts admin actions by role. WebSockets deliver notifications.
- **Data** — PostgreSQL stores accounts, listings and bookings. Redis caches popular searches and detail pages. Booking checks still use the database, and catalog reads fall back to it if Redis is unavailable.

## Run locally

You'll need **JDK 21**, **Node.js 22.12+** with npm, **Docker** running, Git and OpenSSL. The project includes Maven Wrapper. Use Bash or Zsh and two terminals.

### 1. Clone the project and start the database and cache

In **terminal 1**, run the following commands. The credentials are for local development only.

```sh
git clone https://github.com/JanmjayGit/Smart-Tourism-Guide-App.git
cd Smart-Tourism-Guide-App

docker run -d --name vaygo-postgres -p 127.0.0.1:5432:5432 \
  -e POSTGRES_DB=vaygo -e POSTGRES_USER=vaygo -e POSTGRES_PASSWORD=vaygo_local \
  -v vaygo-pgdata:/var/lib/postgresql/data postgres:16

docker run -d --name vaygo-redis -p 127.0.0.1:6379:6379 redis:7-alpine
```

Check that PostgreSQL reports `accepting connections` and Redis returns `PONG`. If PostgreSQL is still starting, repeat the checks after a few seconds.

```sh
docker exec vaygo-postgres pg_isready -h 127.0.0.1 -U vaygo -d vaygo
docker exec vaygo-redis redis-cli ping
```

### 2. Start the API

Continue in **terminal 1**. Spring reads these variables from the shell. The empty provider settings let you start without weather or email credentials.

```sh
cd Smart-Tourism-Guide-App-backend

export DB_URL=jdbc:postgresql://127.0.0.1:5432/vaygo
export DB_USERNAME=vaygo DB_PASSWORD=vaygo_local
export REDIS_HOST=127.0.0.1 REDIS_PORT=6379 REDIS_PASSWORD=''
export SPRING_DATA_REDIS_SSL_ENABLED=false
export JWT_SECRET="$(openssl rand -base64 32)"
export FRONTEND_URL=http://localhost:5173
export WEATHER_BASE_URL=https://api.openweathermap.org/data/2.5
export WEATHER_API_KEY='' BREVO_USERNAME='' BREVO_PASSWORD='' BREVO_EMAIL=''

SPRING_JPA_HIBERNATE_DDL_AUTO=update ./mvnw spring-boot:run
```

The last command creates the tables in your new local database. On later starts, use `./mvnw spring-boot:run` to validate the existing schema. Re-export the variables in any new shell. Generating a new JWT secret signs out existing sessions.

### 3. Start the website

In **terminal 2**, start from the cloned repository root.

```sh
cd smart-tourism-frontend
npm install
VITE_BASE_URL=http://localhost:8080 npm run dev -- --port 5173 --strictPort
```

Open **[localhost:5173](http://localhost:5173)** and choose **Sign up** to create a traveler account. A fresh database has no listings. Open [the places API](http://localhost:8080/api/places?page=0&size=5) to check the server. An empty `content` array and `totalElements` of `0` are expected.

To stop, press Ctrl+C in both terminals and run `docker stop vaygo-postgres vaygo-redis`. Next time, use `docker start vaygo-postgres vaygo-redis` instead of creating the containers again.

## Optional features

Set backend variables in terminal 1 before starting Spring. Put frontend variables in `smart-tourism-frontend/.env.local` and restart Vite. Values prefixed with `VITE_` are visible to browsers. Keep private keys and passwords on the server.

| Feature | Configuration |
| --- | --- |
| Maps and directions | Frontend `VITE_GOOGLE_MAP_API_KEY` |
| Current weather and forecasts | Backend `WEATHER_API_KEY` and frontend `VITE_OWM_API_KEY` for OpenWeather |
| Password reset emails | Backend `BREVO_USERNAME`, `BREVO_PASSWORD` and `BREVO_EMAIL` for a verified sender |
| Image uploads | Frontend `VITE_CLOUDINARY_CLOUD_NAME` and `VITE_CLOUDINARY_UPLOAD_PRESET` |
| Test checkout | Frontend `VITE_RAZORPAY_KEY_ID` with a Razorpay test key ID |

## Explore the code

| Directory | What's inside | Checks to run there |
| --- | --- | --- |
| [Frontend](smart-tourism-frontend/src) | Pages, shared components, hooks and API calls | `npm run lint` and `npm run build` |
| [Backend](Smart-Tourism-Guide-App-backend/src/main/java/SmartTourismGuide/app) | REST controllers, business logic, security and database queries | `./mvnw test` using H2 |

[API examples](Smart-Tourism-Guide-App-backend/API.md) · [Redis cache and integration tests](Smart-Tourism-Guide-App-backend/CACHING.md) · [WebSocket notifications](Smart-Tourism-Guide-App-backend/WebSocket.md)

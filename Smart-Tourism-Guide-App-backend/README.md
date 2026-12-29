# VayGo backend

VayGo brings place discovery, events, hotel reservations, local weather and emergency contacts into one travel guide. The Spring Boot API also handles accounts, favorites, reviews, community submissions, moderation and notifications. PostgreSQL holds application data. Redis speeds up public catalog reads while booking decisions use the database.

## Run locally

Follow [steps 1 and 2 of the local setup guide](../README.md#run-locally) to start PostgreSQL, Redis and the Spring Boot API. Step 3 starts the React frontend. The API runs on port 8080.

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

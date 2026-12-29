# Catalog caching

The public place, hotel and event controllers use Redis through `CatalogCache`. A hit bypasses the service and database. Private lists, administrative reads, navigation, and booking mutations still go directly to their services. Room availability is advisory. Booking checks still run against the database.

## Keys and lifetimes

| Data | Key | Expiry |
| --- | --- | --- |
| Single object | `cache:{domain}:detail:{id}` | 30–60 minutes |
| Paginated or filtered lists | `cache:{domain}:list:{queryHash}` | 5–15 minutes |
| Upcoming events | Same list format | 90–180 seconds |
| Current events and room availability | Same list format | 15–45 seconds |

The domains are `places`, `events`, and `hotels`. The hash is SHA-256 over a fixed-order JSON array of the route, the server date for events, and bound query arguments. Pages include number, size and sort. Values use concrete DTO types with Jackson polymorphic typing disabled. Pages store content and total count, then reconstruct pagination from the request.

## Consistency and failures

- The JPA listener schedules eviction after commit. Rollbacks retain valid entries. Room and booking changes affect hotels. Event images affect events.
- A write removes its detail and all lists in the domain because filters, ranking, and page boundaries may change. A Redis sorted set tracks up to 2,048 active lists per domain. Further variants bypass storage until capacity frees up.
- A revision check in the Redis write script prevents an older database read from refilling the cache after an eviction. The scripts assume standalone Redis, consistent with the current connection factory.
- Concurrent misses share one active database load per key per application instance. Failures are not cached. Redis errors trigger five seconds of bypass. Failed evictions are retried every 15 seconds and affected domains bypass cache locally while pending.
- Retry state lives in memory. Other replicas or a restart during an outage can see old values until expiry. Direct SQL and bulk JPQL bypass JPA callbacks and require explicit invalidation. Use a dedicated Redis instance per environment.

## Verification

Run `./mvnw test` from this directory for the H2 application context and unit tests. For full coverage, start a fresh disposable Redis instance in a separate terminal. The integration tests add and evict catalog keys.

```sh
redis-server --bind 127.0.0.1 --port 16379 --save '' --appendonly no
```

```sh
./mvnw test -Dcatalog.test.redis.port=16379
```

Stop the disposable server with Ctrl+C. The production connection reads `REDIS_HOST`, `REDIS_PORT`, and `REDIS_PASSWORD`. The project defaults to TLS. For a local plain TCP server, set `SPRING_DATA_REDIS_SSL_ENABLED=false`.

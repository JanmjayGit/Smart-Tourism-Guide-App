package SmartTourismGuide.app.cache;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JavaType;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDate;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CompletionException;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ThreadLocalRandom;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicLong;
import java.util.function.Supplier;

@Component
@Slf4j
public class CatalogCache {
    public enum Domain {
        PLACES, EVENTS, HOTELS;

        final String prefix = "cache:" + name().toLowerCase(java.util.Locale.ROOT) + ":";
    }

    private record Slice<T>(List<T> content, long total) {
        Slice {
            if (content == null || total < 0) throw new IllegalArgumentException("Invalid page");
        }
    }
    private record Change(Domain domain, long id) {}
    private record Flight(String key, String revision, long localVersion) {}
    private record Retry(UUID revision, long expiresAt) {}

    // A read begun before a commit must not repopulate the cache after eviction.
    // Bound the per-domain index so writes never scan the Redis keyspace.
    private static final DefaultRedisScript<Long> STORE = new DefaultRedisScript<>("""
        if (redis.call('GET', KEYS[2]) or '') ~= ARGV[1] then return 0 end
        if ARGV[4] == 'list' then
            local now = tonumber(redis.call('TIME')[1])
            redis.call('ZREMRANGEBYSCORE', KEYS[3], '-inf', now)
            if redis.call('ZCARD', KEYS[3]) >= 2048 then return 0 end
            redis.call('ZADD', KEYS[3], now + tonumber(ARGV[3]) + 1, KEYS[1])
            redis.call('EXPIRE', KEYS[3], 910)
        end
        redis.call('SET', KEYS[1], ARGV[2], 'EX', ARGV[3])
        return 1
        """, Long.class);

    private static final DefaultRedisScript<Long> EVICT = new DefaultRedisScript<>("""
        redis.call('SET', KEYS[2], ARGV[1])
        redis.call('DEL', KEYS[1])
        local keys = redis.call('ZRANGE', KEYS[3], 0, -1)
        for _, key in ipairs(keys) do
            if string.sub(key, 1, #ARGV[2]) == ARGV[2] then redis.call('UNLINK', key) end
        end
        redis.call('DEL', KEYS[3])
        return #keys
        """, Long.class);

    private final StringRedisTemplate redis;
    private final ObjectMapper json;
    private final Map<Flight, CompletableFuture<?>> inFlight = new ConcurrentHashMap<>();
    private final Map<Change, Retry> pending = new ConcurrentHashMap<>();
    private final AtomicLong localVersion = new AtomicLong();
    private volatile long retryAt = System.nanoTime();

    public CatalogCache(StringRedisTemplate redis, ObjectMapper mapper) {
        this.redis = redis;
        this.json = mapper.copy().deactivateDefaultTyping();
    }

    public <T> T detail(Domain domain, long id, Class<T> type, Supplier<T> loader) {
        return load(domain, "detail:" + id, json.constructType(type), jitter(1800, 3600), loader);
    }

    public <T> Page<T> page(Domain domain, String route, Pageable pageable, Class<T> type,
                            Supplier<Page<T>> loader, Object... filters) {
        String key = listKey(domain, route, pageable.getPageNumber(), pageable.getPageSize(),
                pageable.getSort().toString(), filters);
        JavaType slice = json.getTypeFactory().constructParametricType(Slice.class, type);
        Slice<T> result = load(domain, key, slice, listTtl(route), () -> {
            Page<T> page = loader.get();
            return new Slice<>(page.getContent(), page.getTotalElements());
        });
        return new PageImpl<>(result.content(), pageable, result.total());
    }

    public <T> List<T> list(Domain domain, String route, Class<T> type, Supplier<List<T>> loader,
                            Object... filters) {
        return load(domain, listKey(domain, route, filters),
                json.getTypeFactory().constructCollectionType(List.class, type), listTtl(route), loader);
    }

    private int listTtl(String route) {
        return switch (route) {
            case "current", "rooms", "available-rooms" -> jitter(15, 45);
            case "upcoming" -> jitter(90, 180);
            default -> jitter(300, 900);
        };
    }

    private int jitter(int min, int max) {
        return ThreadLocalRandom.current().nextInt(min, max + 1);
    }

    private String listKey(Domain domain, String route, Object... filters) {
        try {
            // Hash bound, defaulted parameters in a fixed order, independently of URL order.
            String date = domain == Domain.EVENTS ? LocalDate.now().toString() : "";
            byte[] query = json.writeValueAsBytes(List.of(route, date, filters));
            return "list:" + HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(query));
        } catch (JsonProcessingException | NoSuchAlgorithmException e) {
            log.warn("Skipping unencodable catalog query for {}", domain);
            return null;
        }
    }

    private List<String> keys(Domain domain, String suffix) {
        return List.of(domain.prefix + suffix, domain.prefix + "revision", domain.prefix + "list-index");
    }

    private <T> T load(Domain domain, String suffix, JavaType type, int ttl, Supplier<T> loader) {
        if (suffix == null) return loader.get();
        List<String> keys = keys(domain, suffix);
        String revision = null;
        long version = localVersion.get();
        if (redisReady() && pending.keySet().stream().noneMatch(change -> change.domain == domain)) {
            try {
                List<String> values = redis.opsForValue().multiGet(keys.subList(0, 2));
                if (values != null) {
                    revision = values.get(1) == null ? "" : values.get(1);
                    if (values.get(0) != null) {
                        T hit = json.readValue(values.get(0), type);
                        if (hit != null) return hit;
                    }
                }
            } catch (JsonProcessingException e) {
                log.debug("Ignoring malformed cache entry for {}", domain);
            } catch (RuntimeException e) {
                backOff(e);
            }
        }
        String expected = revision;
        return singleFlight(new Flight(keys.get(0), revision, version), () -> {
            T result = loader.get();
            if (expected != null && result != null) {
                try {
                    redis.execute(STORE, keys, expected, json.writeValueAsString(result),
                            Integer.toString(ttl), suffix.startsWith("list:") ? "list" : "detail");
                } catch (JsonProcessingException e) {
                    log.debug("Cannot serialize catalog entry for {}", domain);
                } catch (RuntimeException e) {
                    backOff(e);
                }
            }
            return result;
        });
    }

    // Each key has one fixed DTO type. Concurrent callers on this JVM share only the active load.
    @SuppressWarnings("unchecked")
    private <T> T singleFlight(Flight key, Supplier<T> loader) {
        CompletableFuture<T> mine = new CompletableFuture<>();
        CompletableFuture<?> active = inFlight.putIfAbsent(key, mine);
        if (active != null) {
            try {
                return (T) active.join();
            } catch (CompletionException e) {
                if (e.getCause() instanceof RuntimeException cause) throw cause;
                throw e;
            }
        }
        try {
            T result = loader.get();
            mine.complete(result);
            return result;
        } catch (RuntimeException | Error e) {
            mine.completeExceptionally(e);
            throw e;
        } finally {
            inFlight.remove(key, mine);
        }
    }

    private boolean redisReady() {
        return System.nanoTime() - retryAt >= 0;
    }

    private void backOff(RuntimeException e) {
        retryAt = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        log.debug("Bypassing catalog Redis temporarily ({})", e.getClass().getSimpleName());
    }

    public void invalidate(Domain domain, long id) {
        Change change = new Change(domain, id);
        Retry retry = new Retry(UUID.randomUUID(), System.nanoTime() + TimeUnit.MINUTES.toNanos(61));
        pending.put(change, retry);
        localVersion.incrementAndGet();
        evict(change, retry);
    }

    private void evict(Change change, Retry retry) {
        // After the longest entry TTL, a failed invalidation can safely be forgotten.
        if (System.nanoTime() - retry.expiresAt >= 0) {
            pending.remove(change, retry);
            return;
        }
        if (!redisReady()) return;
        try {
            redis.execute(EVICT, keys(change.domain, "detail:" + change.id),
                    retry.revision.toString(), change.domain.prefix + "list:");
            pending.remove(change, retry);
        } catch (RuntimeException e) {
            backOff(e);
            log.warn("Catalog invalidation pending for {}", change.domain);
        }
    }

    @Scheduled(fixedDelay = 15000)
    void retryInvalidations() {
        pending.forEach(this::evict);
    }
}

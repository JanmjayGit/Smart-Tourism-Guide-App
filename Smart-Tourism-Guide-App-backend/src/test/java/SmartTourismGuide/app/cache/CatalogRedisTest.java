package SmartTourismGuide.app.cache;

import SmartTourismGuide.app.dto.response.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.redis.connection.lettuce.LettuceConnectionFactory;
import org.springframework.data.redis.core.StringRedisTemplate;

import java.time.LocalDate;
import java.util.List;

import static SmartTourismGuide.app.cache.CatalogCache.Domain.*;
import static org.junit.jupiter.api.Assertions.*;

// Use a disposable local instance only. These tests exercise real Lua scripts and keys.
@EnabledIfSystemProperty(named = "catalog.test.redis.port", matches = "[0-9]+")
class CatalogRedisTest {
    private static LettuceConnectionFactory factory;
    private static StringRedisTemplate redis;
    private static CatalogCache cache;

    @BeforeAll
    static void start() {
        factory = new LettuceConnectionFactory("127.0.0.1", Integer.getInteger("catalog.test.redis.port"));
        factory.afterPropertiesSet();
        redis = new StringRedisTemplate(factory);
        cache = new CatalogCache(redis, new ObjectMapper().registerModule(new JavaTimeModule()));
    }

    @AfterAll
    static void stop() {
        factory.destroy();
    }

    @Test
    void roundTripsPageFiltersAndInvalidatesAllVariants() {
        cache.invalidate(EVENTS, 9);
        var page = PageRequest.of(1, 2, Sort.by("eventDate"));
        var item = EventSummaryDto.builder().id(9L).eventDate(LocalDate.now()).build();
        var expected = new PageImpl<>(List.of(item), page, 3);
        for (String city : List.of("Pune", "Goa")) {
            cache.page(EVENTS, "current", page, EventSummaryDto.class, () -> expected, city);
            assertEquals(expected, cache.page(EVENTS, "current", page, EventSummaryDto.class,
                    () -> fail("expected a cache hit"), city));
        }
        var keys = redis.keys("cache:events:list:*");
        assertEquals(2, keys.size());
        for (String key : keys) {
            assertTrue(key.matches("cache:events:list:[a-f0-9]{64}"));
            assertTrue(redis.getExpire(key) > 0 && redis.getExpire(key) <= 45);
        }
        cache.invalidate(EVENTS, 9);
        assertTrue(redis.keys("cache:events:list:*").isEmpty());
    }

    @Test
    void detailIsTypedAndScopedAndCorruptDataFallsBack() {
        var key = "cache:places:detail:91";
        redis.opsForValue().set(key, "invalid");
        var place = PlaceDetailsDto.builder().id(91L).name("Fort").build();
        cache.detail(PLACES, 91, PlaceDetailsDto.class, () -> place);
        assertEquals(place, cache.detail(PLACES, 91, PlaceDetailsDto.class, () -> fail("miss")));
        assertTrue(redis.getExpire(key) >= 1799 && redis.getExpire(key) <= 3600);
        assertFalse(redis.opsForValue().get(key).contains("@class"));
        cache.invalidate(HOTELS, 91);
        assertTrue(redis.hasKey(key));
        cache.invalidate(PLACES, 91);
        assertFalse(redis.hasKey(key));
    }

    @Test
    void hotelFiltersAndAvailabilityUseSeparateLifetimes() {
        cache.invalidate(HOTELS, 71);
        var page = PageRequest.of(0, 10);
        var hotel = HotelResponseDto.builder().id(71L).name("Test").build();
        cache.page(HOTELS, "search", page, HotelResponseDto.class,
                () -> new PageImpl<>(List.of(hotel), page, 1), "Goa", null, true);
        var normal = redis.keys("cache:hotels:list:*").iterator().next();
        assertTrue(redis.getExpire(normal) >= 299 && redis.getExpire(normal) <= 900);

        var room = RoomResponseDto.builder().id(1L).available(true).build();
        var rooms = List.of(room);
        var today = LocalDate.now();
        cache.list(HOTELS, "available-rooms", RoomResponseDto.class, () -> rooms, 71L, today, today.plusDays(1), 2);
        assertEquals(rooms, cache.list(HOTELS, "available-rooms", RoomResponseDto.class,
                () -> fail("expected room cache hit"), 71L, today, today.plusDays(1), 2));
        var live = redis.keys("cache:hotels:list:*").stream().filter(key -> !normal.equals(key)).findFirst().orElseThrow();
        assertTrue(redis.getExpire(live) > 0 && redis.getExpire(live) <= 45);
        cache.invalidate(HOTELS, 71);
        assertFalse(redis.hasKey(normal));
        assertFalse(redis.hasKey(live));
    }

    @Test
    void anOverlappingWritePreventsStaleRefill() {
        cache.invalidate(HOTELS, 5);
        cache.detail(HOTELS, 5, HotelResponseDto.class, () -> {
            cache.invalidate(HOTELS, 5);
            return HotelResponseDto.builder().id(5L).build();
        });
        assertFalse(redis.hasKey("cache:hotels:detail:5"));
    }
}

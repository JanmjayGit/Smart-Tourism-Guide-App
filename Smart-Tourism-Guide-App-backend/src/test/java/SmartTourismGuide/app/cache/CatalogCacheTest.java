package SmartTourismGuide.app.cache;

import SmartTourismGuide.app.dto.response.EventDto;
import SmartTourismGuide.app.entity.Event;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

import static SmartTourismGuide.app.cache.CatalogCache.Domain.EVENTS;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class CatalogCacheTest {
    @Test
    void redisOutageCoalescesConcurrentLoadsAndDoesNotCacheFailures() throws Exception {
        var redis = mock(StringRedisTemplate.class);
        var start = new CyclicBarrier(6);
        when(redis.opsForValue()).thenAnswer(call -> {
            start.await(5, TimeUnit.SECONDS);
            throw new IllegalStateException("offline");
        });
        var cache = new CatalogCache(redis, new ObjectMapper());
        var calls = new AtomicInteger();
        var result = EventDto.builder().id(8L).build();
        try (var pool = Executors.newFixedThreadPool(6)) {
            var futures = java.util.stream.IntStream.range(0, 6).mapToObj(i ->
                pool.submit(() -> cache.detail(EVENTS, 8, EventDto.class, () -> {
                    calls.incrementAndGet();
                    try {
                        Thread.sleep(100);
                    } catch (InterruptedException e) {
                        throw new AssertionError(e);
                    }
                    return result;
                }))).toList();
            for (var f : futures) assertSame(result, f.get(6, TimeUnit.SECONDS));
        }
        assertEquals(1, calls.get());
        assertThrows(IllegalArgumentException.class, () ->
            cache.detail(EVENTS, 8, EventDto.class, () -> { throw new IllegalArgumentException(); }));
        assertSame(result, cache.detail(EVENTS, 8, EventDto.class, () -> result));
    }

    @Test
    @SuppressWarnings("unchecked")
    void evictsOnlyAfterCommit() {
        ObjectProvider<CatalogCache> provider = mock(ObjectProvider.class);
        var cache = mock(CatalogCache.class);
        when(provider.getObject()).thenReturn(cache);
        var listener = new CatalogChanges(provider);
        var event = new Event();
        event.setId(8L);
        TransactionSynchronizationManager.initSynchronization();
        try {
            listener.changed(event);
            verifyNoInteractions(cache);
            TransactionSynchronizationManager.getSynchronizations().getFirst().afterCommit();
            verify(cache).invalidate(EVENTS, 8L);
        } finally {
            TransactionSynchronizationManager.clearSynchronization();
        }
    }
}

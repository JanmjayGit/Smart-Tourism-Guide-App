package SmartTourismGuide.app.cache;

import SmartTourismGuide.app.entity.*;
import jakarta.persistence.PostPersist;
import jakarta.persistence.PostRemove;
import jakarta.persistence.PostUpdate;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import static SmartTourismGuide.app.cache.CatalogCache.Domain.*;

// Hibernate obtains this listener from Spring. All write paths, including moderation,
// share these callbacks. Capture IDs while the persistence context is still open.
@RequiredArgsConstructor
public class CatalogChanges {
    private final ObjectProvider<CatalogCache> cache;

    @PostPersist
    @PostUpdate
    @PostRemove
    public void changed(Object entity) {
        switch (entity) {
            case Place place -> afterCommit(PLACES, place.getId());
            case Event event -> afterCommit(EVENTS, event.getId());
            case EventImage image -> {
                if (image.getEvent() != null) afterCommit(EVENTS, image.getEvent().getId());
            }
            case Hotel hotel -> afterCommit(HOTELS, hotel.getId());
            case Room room -> afterCommit(HOTELS, room.getHotel().getId());
            case Booking booking -> afterCommit(HOTELS, booking.getHotel().getId());
            default -> throw new IllegalArgumentException("Unexpected catalog entity");
        }
    }

    private void afterCommit(CatalogCache.Domain domain, long id) {
        if (!TransactionSynchronizationManager.isSynchronizationActive()) {
            cache.getObject().invalidate(domain, id);
            return;
        }
        var action = new Eviction(cache, domain, id);
        if (!TransactionSynchronizationManager.getSynchronizations().contains(action)) {
            TransactionSynchronizationManager.registerSynchronization(action);
        }
    }

    private record Eviction(ObjectProvider<CatalogCache> cache, CatalogCache.Domain domain,
                            long id) implements TransactionSynchronization {
        @Override
        public void afterCommit() {
            cache.getObject().invalidate(domain, id);
        }
    }
}

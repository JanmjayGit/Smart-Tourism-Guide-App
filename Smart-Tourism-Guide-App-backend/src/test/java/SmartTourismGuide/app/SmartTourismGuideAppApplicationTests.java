package SmartTourismGuide.app;

import SmartTourismGuide.app.controller.AdminDashboardController;
import SmartTourismGuide.app.enums.EmergencyServiceCategory;
import jakarta.persistence.EntityManager;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.transaction.annotation.Transactional;
import SmartTourismGuide.app.controller.EventController;
import SmartTourismGuide.app.controller.PlaceController;
import SmartTourismGuide.app.controller.HotelController;
import SmartTourismGuide.app.entity.*;
import SmartTourismGuide.app.enums.PlaceCategory;
import SmartTourismGuide.app.enums.RoomType;
import SmartTourismGuide.app.repository.PlaceRepository;
import SmartTourismGuide.app.repository.HotelRepository;
import SmartTourismGuide.app.repository.RoomRepository;
import java.math.BigDecimal;
import SmartTourismGuide.app.enums.EventCategory;
import SmartTourismGuide.app.repository.EventRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:catalog;MODE=PostgreSQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.data.redis.host=127.0.0.1",
        "spring.data.redis.port=${catalog.test.redis.port:1}"
})
@ActiveProfiles("test")
class SmartTourismGuideAppApplicationTests {
    @Test
    void contextLoads() {}

    @Test
    @WithMockUser(roles = "ADMIN")
    @Transactional
    void dashboardCountsExcludeDeletedRows(@Autowired AdminDashboardController dashboard,
                                           @Autowired EntityManager em) {
        var before = dashboard.getCounts();
        var user = new User();
        user.setUsername("reviewer");
        user.setEmail("reviewer@example.org");
        user.setPassword("test-only");
        em.persist(user);
        var place = new Place();
        place.setName("Museum");
        place.setCategory(PlaceCategory.MUSEUM);
        place.setLatitude(BigDecimal.ONE);
        place.setLongitude(BigDecimal.TEN);
        em.persist(place);
        var review = new Review();
        review.setPlace(place);
        review.setUser(user);
        review.setRating(4);
        em.persist(review);
        var service = EmergencyServiceEntity.builder().name("Ambulance")
                .category(EmergencyServiceCategory.AMBULANCE).phone("123")
                .latitude(BigDecimal.ONE).longitude(BigDecimal.TEN)
                .address("Test street").city("Delhi").deleted(false).build();
        em.persist(service);
        assertEquals(new AdminDashboardController.Counts(before.reviews() + 1,
                before.emergencyServices() + 1), dashboard.getCounts());
        review.setDeleted(true);
        service.setDeleted(true);
        assertEquals(before, dashboard.getCounts());
    }

    @Test
    @WithMockUser
    void dashboardCountsRequireAdmin(@Autowired AdminDashboardController dashboard) {
        assertThrows(org.springframework.security.access.AccessDeniedException.class, dashboard::getCounts);
    }

    @Test
    @EnabledIfSystemProperty(named = "catalog.test.redis.port", matches = "[0-9]+")
    void eventWritesEvictAfterCommit(@Autowired EventRepository events, @Autowired EventController api,
                                     @Autowired StringRedisTemplate redis, @Autowired TransactionTemplate tx) {
        api.getCurrentEvents(0, 10);
        assertFalse(redis.keys("cache:events:list:*").isEmpty());
        Event event = events.save(Event.builder().name("Exhibition").category(EventCategory.CULTURAL)
                .city("Delhi").eventDate(LocalDate.now()).build());
        assertTrue(redis.keys("cache:events:list:*").isEmpty());
        String key = "cache:events:detail:" + event.getId();
        api.getEventById(event.getId());
        assertTrue(redis.hasKey(key));
        tx.executeWithoutResult(status -> {
            Event current = events.findById(event.getId()).orElseThrow();
            current.setName("Rollback");
            events.flush();
            status.setRollbackOnly();
        });
        assertTrue(redis.hasKey(key));
        event.setName("Updated");
        events.save(event);
        assertFalse(redis.hasKey(key));
        assertEquals("Updated", api.getEventById(event.getId()).getBody().getName());
        events.deleteById(event.getId());
        assertFalse(redis.hasKey(key));
    }

    @Test
    @EnabledIfSystemProperty(named = "catalog.test.redis.port", matches = "[0-9]+")
    void placeChangesEvictPublicPages(@Autowired PlaceRepository places, @Autowired PlaceController api,
                                      @Autowired StringRedisTemplate redis) {
        var place = new Place();
        place.setName("Museum");
        place.setCategory(PlaceCategory.MUSEUM);
        place.setLatitude(BigDecimal.ONE);
        place.setLongitude(BigDecimal.TEN);
        places.save(place);
        var id = place.getId();
        var first = api.getAllPlaces(0, 20);
        assertEquals(first, api.getAllPlaces(0, 20));
        api.getPlaceDetails(id);
        assertTrue(redis.hasKey("cache:places:detail:" + id));
        assertFalse(redis.keys("cache:places:list:*").isEmpty());
        place.setDeleted(true);
        places.save(place);
        assertFalse(redis.hasKey("cache:places:detail:" + id));
        assertTrue(redis.keys("cache:places:list:*").isEmpty());
    }

    @Test
    @EnabledIfSystemProperty(named = "catalog.test.redis.port", matches = "[0-9]+")
    void roomChangesRefreshHotel(@Autowired HotelRepository hotels, @Autowired RoomRepository rooms,
                                  @Autowired HotelController api, @Autowired StringRedisTemplate redis) {
        var hotel = new Hotel();
        hotel.setName("Test hotel");
        hotel.setCity("Delhi");
        hotel.setAddress("Delhi");
        hotels.save(hotel);
        var id = hotel.getId();
        api.getHotelById(id);
        assertTrue(redis.hasKey("cache:hotels:detail:" + id));
        var room = new Room();
        room.setHotel(hotel);
        room.setRoomType(RoomType.STANDARD);
        room.setPricePerNight(BigDecimal.TEN);
        rooms.save(room);
        assertFalse(redis.hasKey("cache:hotels:detail:" + id));
        assertEquals(1, api.getHotelById(id).getBody().getRooms().size());
        assertEquals(1, api.getHotelById(id).getBody().getRooms().size());
    }
}

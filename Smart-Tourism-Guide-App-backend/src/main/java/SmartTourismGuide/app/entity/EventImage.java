package SmartTourismGuide.app.entity;

import SmartTourismGuide.app.cache.CatalogChanges;
import jakarta.persistence.*;
import lombok.*;

@Entity
@EntityListeners(CatalogChanges.class)
@Table(name = "event_images")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EventImage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id")
    private Event event;
}
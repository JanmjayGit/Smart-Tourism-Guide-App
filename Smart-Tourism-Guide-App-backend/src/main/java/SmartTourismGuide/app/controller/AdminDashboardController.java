package SmartTourismGuide.app.controller;

import SmartTourismGuide.app.repository.EmergencyServiceRepository;
import SmartTourismGuide.app.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/dashboard")
@RequiredArgsConstructor
public class AdminDashboardController {

    private final ReviewRepository reviews;
    private final EmergencyServiceRepository emergencyServices;

    public record Counts(long reviews, long emergencyServices) {}

    @GetMapping("/counts")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional(readOnly = true)
    public Counts getCounts() {
        return new Counts(reviews.countByDeletedFalse(), emergencyServices.countByDeletedFalse());
    }
}

package com.naviora.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Locale;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.naviora.domain.Guide;
import com.naviora.domain.GuideBooking;
import com.naviora.dto.GuideBookingRequest;
import com.naviora.dto.GuideBookingResponse;
import com.naviora.dto.GuideResponse;
import com.naviora.repository.GuideBookingRepository;
import com.naviora.repository.GuideRepository;
import com.naviora.security.CurrentUserService;

@Service
public class GuideService {
    private final GuideRepository guides;
    private final GuideBookingRepository bookings;
    private final CurrentUserService currentUser;

    public GuideService(GuideRepository guides, GuideBookingRepository bookings, CurrentUserService currentUser) {
        this.guides = guides;
        this.bookings = bookings;
        this.currentUser = currentUser;
    }

    @Transactional(readOnly = true)
    public List<GuideResponse> list(String location, String language) {
        String locationFilter = normalize(location);
        String languageFilter = normalize(language);
        return guides.findAll(Sort.by(Sort.Direction.ASC, "name")).stream()
                .filter(guide -> locationFilter == null || guide.getLocation().toLowerCase(Locale.ROOT).contains(locationFilter))
                .filter(guide -> languageFilter == null || guide.getLanguages().stream()
                        .anyMatch(value -> value.toLowerCase(Locale.ROOT).contains(languageFilter)))
                .map(this::toGuideResponse).toList();
    }

    @Transactional
    public GuideBookingResponse book(GuideBookingRequest request) {
        Guide guide;
        if (request.guideId() != null && !request.guideId().isBlank()) {
            guide = guides.findById(request.guideId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Guide not found."));
        } else if (request.guideName() != null && !request.guideName().isBlank()) {
            guide = guides.findFirstByNameIgnoreCase(request.guideName().trim())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Guide not found."));
        } else {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Provide a guideId or guideName.");
        }
        GuideBooking booking = new GuideBooking();
        booking.setOwner(currentUser.currentUser());
        booking.setGuide(guide);
        booking.setDestination(guide.getLocation());
        booking.setTourDate(request.tourDate());
        booking.setTravelers(request.travelers());
        booking.setTotalPrice(guide.getDailyRate().multiply(BigDecimal.valueOf(request.travelers()))
                .setScale(2, RoundingMode.HALF_UP));
        booking.setCurrency(guide.getCurrency());
        booking.setStatus("REQUESTED");
        booking.setNotes(request.notes());
        return toBookingResponse(bookings.save(booking));
    }

    @Transactional(readOnly = true)
    public List<GuideBookingResponse> bookings() {
        return bookings.findAllByOwner_IdOrderByCreatedAtDesc(currentUser.currentUserId()).stream()
                .map(this::toBookingResponse).toList();
    }

    private GuideResponse toGuideResponse(Guide guide) {
        return new GuideResponse(guide.getId(), guide.getName(), guide.getLocation(), guide.getRating(),
                guide.getReviewCount(), guide.getDailyRate(), guide.getCurrency(), guide.getPhotoUrl(),
                guide.getExperienceYears(), guide.getLanguages().stream().sorted().toList(),
                guide.getTags().stream().sorted().toList());
    }

    private GuideBookingResponse toBookingResponse(GuideBooking booking) {
        return new GuideBookingResponse(booking.getId(), booking.getGuide().getId(), booking.getGuide().getName(),
                booking.getDestination(), booking.getTourDate(), booking.getTravelers(), booking.getTotalPrice(),
                booking.getCurrency(), booking.getStatus(), booking.getCreatedAt());
    }

    private String normalize(String value) {
        return value == null || value.isBlank() ? null : value.trim().toLowerCase(Locale.ROOT);
    }
}

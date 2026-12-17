package com.naviora.service;

import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.naviora.domain.Itinerary;
import com.naviora.dto.ItineraryRequest;
import com.naviora.dto.ItineraryResponse;
import com.naviora.repository.ItineraryRepository;
import com.naviora.security.CurrentUserService;

@Service
public class ItineraryService {
    private final ItineraryRepository itineraries;
    private final CurrentUserService currentUser;
    private final ItineraryGenerator generator;

    public ItineraryService(ItineraryRepository itineraries, CurrentUserService currentUser,
                            ItineraryGenerator generator) {
        this.itineraries = itineraries;
        this.currentUser = currentUser;
        this.generator = generator;
    }

    @Transactional
    public ItineraryResponse create(ItineraryRequest request) {
        Itinerary itinerary = new Itinerary();
        itinerary.setOwner(currentUser.currentUser());
        itinerary.setPreferences(request.preferences());
        itinerary.setDestination(request.destination().trim());
        itinerary.setDays(request.days());
        itinerary.setBudget(request.budget());
        itinerary.setTravelers(request.travelers());
        itinerary.setInterests(request.interests() == null ? List.of() : List.copyOf(request.interests()));
        itinerary.setItineraryText(generator.generate(request));
        return toResponse(itineraries.save(itinerary));
    }

    @Transactional(readOnly = true)
    public List<ItineraryResponse> list() {
        UUID ownerId = currentUser.currentUserIdIfPresent();
        if (ownerId == null) return List.of();
        return itineraries.findAllByOwner_IdOrderByCreatedAtDesc(ownerId).stream()
                .map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ItineraryResponse get(UUID id) {
        UUID ownerId = currentUser.currentUserIdIfPresent();
        Itinerary itinerary = (ownerId == null
                ? itineraries.findByIdAndOwnerIsNull(id)
                : itineraries.findByIdAndOwner_Id(id, ownerId))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Itinerary not found."));
        return toResponse(itinerary);
    }

    @Transactional
    public void delete(UUID id) {
        Itinerary itinerary = itineraries.findByIdAndOwner_Id(id, currentUser.currentUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Itinerary not found."));
        itineraries.delete(itinerary);
    }

    @Transactional
    public ItineraryResponse update(UUID id, String text) {
        Itinerary itinerary = itineraries.findByIdAndOwner_Id(id, currentUser.currentUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Itinerary not found."));
        itinerary.setItineraryText(text);
        return toResponse(itineraries.save(itinerary));
    }

    private ItineraryResponse toResponse(Itinerary itinerary) {
        return new ItineraryResponse(itinerary.getId(), itinerary.getDestination(), itinerary.getDays(),
                itinerary.getBudget(), itinerary.getTravelers(), List.copyOf(itinerary.getInterests()),
                itinerary.getItineraryText(), itinerary.getCreatedAt());
    }
}

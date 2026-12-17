package com.naviora.controller;

import java.net.URI;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.naviora.dto.ItineraryRequest;
import com.naviora.dto.ItineraryResponse;
import com.naviora.service.ItineraryService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/itineraries")
public class ItineraryController {
    private final ItineraryService itineraries;

    public ItineraryController(ItineraryService itineraries) {
        this.itineraries = itineraries;
    }

    @GetMapping
    public java.util.List<ItineraryResponse> list() {
        return itineraries.list();
    }

    @PostMapping
    public ResponseEntity<ItineraryResponse> create(@Valid @RequestBody ItineraryRequest request) {
        ItineraryResponse response = itineraries.create(request);
        return ResponseEntity.created(URI.create("/api/itineraries/" + response.id())).body(response);
    }

    public record EditRequest(@jakarta.validation.constraints.NotBlank @jakarta.validation.constraints.Size(max=20000) String itinerary) {}

    @org.springframework.web.bind.annotation.PutMapping("/{id}")
    public ItineraryResponse update(@PathVariable UUID id, @Valid @RequestBody EditRequest request) { return itineraries.update(id, request.itinerary()); }

    @org.springframework.web.bind.annotation.DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) { itineraries.delete(id); return ResponseEntity.noContent().build(); }

    @GetMapping("/{id}")
    public ItineraryResponse get(@PathVariable UUID id) {
        return itineraries.get(id);
    }
}

package com.naviora.controller;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import com.naviora.dto.DestinationResponse;
import com.naviora.service.DestinationService;

@RestController
@RequestMapping("/api/destinations")
public class DestinationController {
    private final DestinationService destinations;

    public DestinationController(DestinationService destinations) {
        this.destinations = destinations;
    }

    @GetMapping("/{id}")
    public DestinationResponse get(@org.springframework.web.bind.annotation.PathVariable String id) {
        return destinations.list(null).stream().filter(x -> x.id().equals(id)).findFirst()
            .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND, "Destination not found."));
    }

    @GetMapping
    public List<DestinationResponse> list(@RequestParam(required = false) String search) {
        return destinations.list(search);
    }
}

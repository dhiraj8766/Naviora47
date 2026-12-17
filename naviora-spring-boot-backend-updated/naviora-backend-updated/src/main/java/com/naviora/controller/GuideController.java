package com.naviora.controller;

import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import com.naviora.dto.GuideBookingRequest;
import com.naviora.dto.GuideBookingResponse;
import com.naviora.dto.GuideResponse;
import com.naviora.service.GuideService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/guides")
public class GuideController {
    private final GuideService guides;

    public GuideController(GuideService guides) {
        this.guides = guides;
    }

    @GetMapping
    public List<GuideResponse> list(@RequestParam(required = false) String location,
                                    @RequestParam(required = false) String language) {
        return guides.list(location, language);
    }

    @PostMapping("/book")
    public ResponseEntity<GuideBookingResponse> book(@Valid @RequestBody GuideBookingRequest request) {
        return ResponseEntity.status(201).body(guides.book(request));
    }

    @GetMapping("/bookings")
    public List<GuideBookingResponse> bookings() {
        return guides.bookings();
    }
}

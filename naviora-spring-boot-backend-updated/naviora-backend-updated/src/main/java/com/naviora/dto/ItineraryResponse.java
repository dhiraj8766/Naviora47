package com.naviora.dto;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record ItineraryResponse(UUID id, String destination, Integer days, String budget,
                                Integer travelers, List<String> interests, String itinerary,
                                OffsetDateTime createdAt) { }

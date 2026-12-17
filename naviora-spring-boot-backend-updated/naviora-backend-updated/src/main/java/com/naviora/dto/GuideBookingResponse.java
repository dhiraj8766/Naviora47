package com.naviora.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

public record GuideBookingResponse(UUID id, String guideId, String guideName, String destination,
                                   LocalDate tourDate, Integer travelers, BigDecimal totalPrice,
                                   String currency, String status, OffsetDateTime createdAt) { }

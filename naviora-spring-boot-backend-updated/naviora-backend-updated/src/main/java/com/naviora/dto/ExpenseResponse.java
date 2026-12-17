package com.naviora.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

public record ExpenseResponse(UUID id, String tripName, String category, String description,
                              BigDecimal amount, String currency, LocalDate spentAt,
                              OffsetDateTime createdAt) { }

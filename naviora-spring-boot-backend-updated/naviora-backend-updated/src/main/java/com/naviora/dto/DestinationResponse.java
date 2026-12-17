package com.naviora.dto;

import java.math.BigDecimal;

public record DestinationResponse(String id, String name, String country, BigDecimal rating,
                                 BigDecimal budgetFrom, String currency, String bestTime,
                                 String tag, String imageUrl) { }

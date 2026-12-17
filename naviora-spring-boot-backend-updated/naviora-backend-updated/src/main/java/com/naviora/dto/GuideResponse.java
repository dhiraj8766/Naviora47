package com.naviora.dto;

import java.math.BigDecimal;
import java.util.List;

public record GuideResponse(String id, String name, String location, BigDecimal rating,
                            Integer reviewCount, BigDecimal dailyRate, String currency,
                            String photoUrl, Integer experienceYears,
                            List<String> languages, List<String> tags) { }

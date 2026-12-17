package com.naviora.dto;

import java.util.List;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ItineraryRequest(
        @NotBlank @Size(max = 120) String destination,
        @NotNull @Min(1) @Max(30) Integer days,
        @Size(max = 80) String budget,
        @NotNull @Min(1) @Max(20) Integer travelers,
        @Size(max = 12) List<@NotBlank @Size(max = 40) String> interests,
        @Size(max=5000) String preferences) { }

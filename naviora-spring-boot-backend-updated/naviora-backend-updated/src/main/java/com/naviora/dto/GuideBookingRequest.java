package com.naviora.dto;

import java.time.LocalDate;
import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record GuideBookingRequest(
        @JsonAlias("guide_id") @Size(max = 80) String guideId,
        @JsonAlias("guide_name") @Size(max = 120) String guideName,
        @JsonAlias("tour_date") @NotNull @FutureOrPresent LocalDate tourDate,
        @NotNull @Min(1) @Max(20) Integer travelers,
        @Size(max = 500) String notes) { }

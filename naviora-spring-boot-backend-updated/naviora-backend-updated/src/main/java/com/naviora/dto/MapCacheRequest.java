package com.naviora.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record MapCacheRequest(
        @Size(max = 80) String regionId,
        @NotBlank @Size(max = 120) String name,
        @JsonAlias("lat") @NotNull @DecimalMin("-90.0") @DecimalMax("90.0") Double latitude,
        @JsonAlias("lng") @NotNull @DecimalMin("-180.0") @DecimalMax("180.0") Double longitude,
        @NotNull @Min(1) @Max(19) Integer zoom) { }

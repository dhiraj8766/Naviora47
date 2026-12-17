package com.naviora.dto;

import java.time.OffsetDateTime;
import java.util.UUID;

public record MapCacheResponse(UUID id, String regionName, Double latitude, Double longitude,
                               Integer zoom, Integer estimatedTileCount, String status,
                               OffsetDateTime requestedAt) { }

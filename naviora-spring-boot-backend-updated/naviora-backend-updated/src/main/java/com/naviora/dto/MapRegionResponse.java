package com.naviora.dto;

public record MapRegionResponse(String id, String name, String country, Double latitude,
                                Double longitude, Integer zoom) { }

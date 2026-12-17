package com.naviora.config;

import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "naviora.cors")
public record CorsProperties(List<String> allowedOriginPatterns) { }

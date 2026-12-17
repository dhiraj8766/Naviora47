package com.naviora.service;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import com.fasterxml.jackson.databind.JsonNode;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

@Service
public class TravelAiService {
    private static final Logger log = LoggerFactory.getLogger(TravelAiService.class);
    private final RestClient restClient;
    private final String apiKey;
    private final String apiUrl;
    private final String model;

    public TravelAiService(RestClient navioraAiRestClient,
                           @Value("${naviora.ai.api-key:}") String apiKey,
                           @Value("${naviora.ai.api-url}") String apiUrl,
                           @Value("${naviora.ai.model}") String model) {
        this.restClient = navioraAiRestClient;
        this.apiKey = apiKey;
        this.apiUrl = apiUrl;
        this.model = model;
    }

    public Optional<String> generate(String systemPrompt, String userPrompt) {
        if (apiKey == null || apiKey.isBlank()) return Optional.empty();
        try {
            Map<String, Object> payload = Map.of(
                    "model", model,
                    "messages", List.of(
                            Map.of("role", "system", "content", systemPrompt),
                            Map.of("role", "user", "content", userPrompt)));
            JsonNode response = restClient.post()
                    .uri(apiUrl)
                    .contentType(MediaType.APPLICATION_JSON)
                    .headers(headers -> headers.setBearerAuth(apiKey))
                    .body(payload)
                    .retrieve()
                    .body(JsonNode.class);
            if (response == null) return Optional.empty();
            String content = response.path("choices").path(0).path("message").path("content").asText("");
            return content.isBlank() ? Optional.empty() : Optional.of(content.trim());
        } catch (RestClientException exception) {
            log.warn("Configured AI provider could not complete a request; using the local response.");
            log.warn("AI provider error: {}", exception.getMessage(), exception);

            return Optional.empty();
        }
    }
}

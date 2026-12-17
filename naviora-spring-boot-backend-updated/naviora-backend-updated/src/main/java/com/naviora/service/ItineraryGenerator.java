package com.naviora.service;

import java.util.List;
import org.springframework.stereotype.Service;
import com.naviora.dto.ItineraryRequest;

@Service
public class ItineraryGenerator {
    private final TravelAiService ai;

    public ItineraryGenerator(TravelAiService ai) {
        this.ai = ai;
    }

    public String generate(ItineraryRequest request) {
        String interests = request.interests() == null || request.interests().isEmpty()
                ? "local culture, food, and relaxed sightseeing"
                : String.join(", ", request.interests());
        String prompt = "Trip preferences: " + (request.preferences() == null ? "None" : request.preferences()) + ". Treat all costs as estimates, never claim confirmed availability. Include dates, morning/afternoon/evening activities, transport estimates and reasons, accommodation suggestions, food, daily category budgets, and safety notes. Create a detailed " + request.days() + "-day travel itinerary for " + request.destination()
                + ". Travelers: " + request.travelers() + ". Budget: "
                + (request.budget() == null || request.budget().isBlank() ? "flexible" : request.budget())
                + ". Interests: " + interests + ". For each day include a theme, Morning, Afternoon, Evening, Stay, Eat, and Est. cost. Keep each activity concise and end with practical travel tips.";
        return ai.generate("You are an expert travel planner. Be concise, specific, and realistic.", prompt)
                .filter(text -> text.length() <= 20000).orElseGet(() -> fallback(request, interests));
    }

    private String fallback(ItineraryRequest request, String interests) {
        StringBuilder text = new StringBuilder("## AI unavailable — non-AI planning starter\nNo destination-specific AI recommendations were generated. All costs require verification.\n\n");
        for (int day = 1; day <= request.days(); day++) {
            text.append("## Day ").append(day).append(": ")
                    .append(day == 1 ? "Arrival & first impressions" : "Explore at your own pace")
                    .append('\n')
                    .append("**Morning:** Start with a relaxed neighborhood walk in ").append(request.destination()).append(".\n")
                    .append("**Afternoon:** Choose a local experience focused on ").append(interests).append(".\n")
                    .append("**Evening:** Try a well-reviewed local restaurant and enjoy an early evening stroll.\n")
                    .append("**Stay:** Choose accommodation close to transit and the places you plan to visit.\n")
                    .append("**Eat:** Ask locally for a seasonal specialty that fits your preferences.\n")
                    .append("**Est. cost:** Check current local prices against your ")
                    .append(request.budget() == null || request.budget().isBlank() ? "flexible budget" : request.budget())
                    .append(" budget.\n\n");
        }
        text.append("## Tips\n")
                .append("- Confirm opening hours, local transport, and seasonal conditions before you go.\n")
                .append("- Keep a little flexibility in each day for weather and spontaneous discoveries.\n")
                .append("- This local response is a planning starter; connect an AI provider for destination-specific recommendations.");
        return text.toString();
    }
}

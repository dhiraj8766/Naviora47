package com.naviora.service;

import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.naviora.domain.ChatMessage;
import com.naviora.dto.ChatMessageResponse;
import com.naviora.dto.ChatReplyResponse;
import com.naviora.repository.ChatMessageRepository;
import com.naviora.security.CurrentUserService;

@Service
public class ChatService {
    private static final String SYSTEM_PROMPT = "You are Naviora, an expert AI travel companion. Give concise, friendly, actionable travel advice about destinations, itineraries, budgets, food, safety, packing, and local etiquette. For unrelated questions, gently steer the conversation back to travel.";
    private final ChatMessageRepository messages;
    private final CurrentUserService currentUser;
    private final TravelAiService ai;

    public ChatService(ChatMessageRepository messages, CurrentUserService currentUser, TravelAiService ai) {
        this.messages = messages;
        this.currentUser = currentUser;
        this.ai = ai;
    }

    @Transactional
    public ChatReplyResponse send(String prompt) {
        var owner = currentUser.currentUser();
        List<ChatMessage> recent = messages.findByOwner_IdOrderByCreatedAtDesc(owner.getId(), PageRequest.of(0, 20));
        Collections.reverse(recent);
        String conversation = recent.stream()
                .map(message -> message.getRole().toLowerCase(Locale.ROOT) + ": " + message.getContent())
                .collect(Collectors.joining("\n"));
        ChatMessage userMessage = new ChatMessage();
        userMessage.setOwner(owner);
        userMessage.setRole("USER");
        userMessage.setContent(prompt.trim());
        messages.save(userMessage);

        String aiPrompt = conversation.isBlank() ? prompt : "Recent conversation:\n" + conversation + "\n\nUser: " + prompt;
        String reply = ai.generate(SYSTEM_PROMPT, aiPrompt).orElseGet(() -> "AI unavailable — non-AI guidance: " + fallback(prompt));
        ChatMessage assistantMessage = new ChatMessage();
        assistantMessage.setOwner(owner);
        assistantMessage.setRole("ASSISTANT");
        assistantMessage.setContent(reply);
        messages.save(assistantMessage);
        return new ChatReplyResponse(reply, assistantMessage.getId(), assistantMessage.getCreatedAt());
    }

    @Transactional(readOnly = true)
    public List<ChatMessageResponse> history() {
        List<ChatMessage> recent = messages.findByOwner_IdOrderByCreatedAtDesc(
                currentUser.currentUserId(), PageRequest.of(0, 100));
        Collections.reverse(recent);
        return recent.stream().map(this::toResponse).toList();
    }

    @Transactional
    public void clearHistory() {
        messages.deleteAllForOwner(currentUser.currentUserId());
    }

    private ChatMessageResponse toResponse(ChatMessage message) {
        return new ChatMessageResponse(message.getId(), message.getRole().toLowerCase(Locale.ROOT),
                message.getContent(), message.getCreatedAt());
    }

    private String fallback(String prompt) {
        String lower = prompt.toLowerCase(Locale.ROOT);
        if (lower.contains("budget") || lower.contains("cost")) {
            return "A helpful first step is to split your trip budget across lodging, local transport, meals, and activities, then keep a small reserve for unexpected costs. Share your destination, dates, and budget and I can help shape a practical plan.";
        }
        if (lower.contains("safe") || lower.contains("safety")) {
            return "For a safer trip, check current local travel guidance, keep copies of important documents, use well-reviewed transport, and share your itinerary with someone you trust. Tell me where and when you are traveling for more focused planning.";
        }
        return "I can help plan destinations, daily itineraries, food stops, budgets, packing, and local travel tips. Share your destination, dates, and travel style, and I’ll suggest a practical next step. For current, destination-specific recommendations, configure an AI provider.";
    }
}

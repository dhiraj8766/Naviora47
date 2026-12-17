package com.naviora.controller;

import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.naviora.dto.ChatMessageRequest;
import com.naviora.dto.ChatMessageResponse;
import com.naviora.dto.ChatReplyResponse;
import com.naviora.service.ChatService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/chat")
public class ChatController {
    private final ChatService chat;

    public ChatController(ChatService chat) {
        this.chat = chat;
    }

    @PostMapping("/message")
    public ChatReplyResponse send(@Valid @RequestBody ChatMessageRequest request) {
        return chat.send(request.message());
    }

    @GetMapping("/history")
    public List<ChatMessageResponse> history() {
        return chat.history();
    }

    @DeleteMapping("/history")
    public ResponseEntity<Void> clearHistory() {
        chat.clearHistory();
        return ResponseEntity.noContent().build();
    }
}

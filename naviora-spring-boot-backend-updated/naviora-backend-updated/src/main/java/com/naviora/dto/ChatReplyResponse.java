package com.naviora.dto;

import java.time.OffsetDateTime;
import java.util.UUID;

public record ChatReplyResponse(String reply, UUID messageId, OffsetDateTime createdAt) { }

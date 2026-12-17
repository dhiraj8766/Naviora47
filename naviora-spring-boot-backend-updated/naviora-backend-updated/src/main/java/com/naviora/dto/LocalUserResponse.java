package com.naviora.dto;

import java.util.UUID;

public record LocalUserResponse(UUID id, String email, String fullName, String role, String accessToken) { }

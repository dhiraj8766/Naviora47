package com.naviora.security;

import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import com.naviora.domain.UserAccount;
import com.naviora.repository.UserAccountRepository;

@Service
public class CurrentUserService {
    private final UserAccountRepository users;
    private final Environment environment;
    private final UUID developmentUserId;

    public CurrentUserService(UserAccountRepository users, Environment environment,
                              @Value("${naviora.security.dev-user-id}") UUID developmentUserId) {
        this.users = users;
        this.environment = environment;
        this.developmentUserId = developmentUserId;
    }

    public UUID currentUserId() {
        UUID id = currentUserIdIfPresent();
        if (id == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "A valid access token is required.");
        }
        return id;
    }

    public UUID currentUserIdIfPresent() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication instanceof JwtAuthenticationToken jwtAuthentication) {
            try {
                UUID id = UUID.fromString(jwtAuthentication.getToken().getSubject());
                UserAccount account = users.findById(id).orElse(null);
                if (account == null || !account.isActive()) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account is inactive.");
                return id;
            } catch (IllegalArgumentException exception) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "The access token has an invalid user id.");
            }
        }
        if (authentication != null && authentication.isAuthenticated()
                && authentication.getPrincipal() instanceof UUID userId) {
            UserAccount account = users.findById(userId).orElse(null);
            if (account == null || !account.isActive()) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account is inactive or unavailable.");
            return userId;
        }
        return null;
    }

    public UserAccount currentUser() {
        UUID id = currentUserId();
        return users.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account not found."));
    }

    public UserAccount currentUserIfPresent() {
        UUID id = currentUserIdIfPresent();
        return id == null ? null : currentUser();
    }
}

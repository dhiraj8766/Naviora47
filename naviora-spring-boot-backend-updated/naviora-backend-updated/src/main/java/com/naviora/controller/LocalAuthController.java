package com.naviora.controller;

import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.context.annotation.Profile;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import com.naviora.domain.UserAccount;
import com.naviora.dto.LocalLoginRequest;
import com.naviora.dto.LocalRegisterRequest;
import com.naviora.dto.LocalUserResponse;
import com.naviora.repository.UserAccountRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")

public class LocalAuthController {
    private final com.naviora.security.LocalJwtService jwt;
    private final UserAccountRepository users;
    private final PasswordEncoder passwordEncoder;
    private final SecurityContextRepository securityContextRepository;

    public LocalAuthController(UserAccountRepository users, PasswordEncoder passwordEncoder,
                               SecurityContextRepository securityContextRepository, com.naviora.security.LocalJwtService jwt) {
        this.jwt = jwt;
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.securityContextRepository = securityContextRepository;
    }

    @GetMapping("/csrf")
    public java.util.Map<String,String> csrf(org.springframework.security.web.csrf.CsrfToken token) { return java.util.Map.of("token", token.getToken(), "headerName", token.getHeaderName()); }

    @PostMapping("/register")
    public ResponseEntity<LocalUserResponse> register(@Valid @RequestBody LocalRegisterRequest request,
                                                       HttpServletRequest servletRequest,
                                                       HttpServletResponse servletResponse) {
        String email = normalizeEmail(request.email());
        if (users.findByEmailIgnoreCase(email).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }

        UserAccount user = new UserAccount(UUID.randomUUID());
        user.setEmail(email);
        user.setFullName(request.fullName().trim());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user = users.save(user);
        signIn(user, servletRequest, servletResponse);
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(user));
    }

    @PostMapping("/login")
    public LocalUserResponse login(@Valid @RequestBody LocalLoginRequest request,
                                   HttpServletRequest servletRequest, HttpServletResponse servletResponse) {
        UserAccount user = users.findByEmailIgnoreCase(normalizeEmail(request.email()))
                .filter(account -> account.getPasswordHash() != null
                        && passwordEncoder.matches(request.password(), account.getPasswordHash()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email or password is incorrect."));
        signIn(user, servletRequest, servletResponse);
        return toResponse(user);
    }

    @GetMapping("/me")
    public LocalUserResponse me() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()
                || !(authentication.getPrincipal() instanceof UUID) && !(authentication instanceof org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sign in to continue.");
        }
        UUID userId = authentication instanceof org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken token ? UUID.fromString(token.getToken().getSubject()) : (UUID)authentication.getPrincipal();
        return users.findById(userId).filter(UserAccount::isActive).map(this::toResponse)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sign in to continue."));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletRequest request) {
        SecurityContextHolder.clearContext();
        HttpSession session = request.getSession(false);
        if (session != null) session.invalidate();
        return ResponseEntity.noContent().build();
    }

    private void signIn(UserAccount user, HttpServletRequest request, HttpServletResponse response) {
        if (!user.isActive()) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Account is inactive.");
        if (request.getSession(false) != null) request.changeSessionId();
        Authentication authentication = new UsernamePasswordAuthenticationToken(
                user.getId(), null, List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole())));
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        securityContextRepository.saveContext(context, request, response);
    }

    private static String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private LocalUserResponse toResponse(UserAccount user) {
        return new LocalUserResponse(user.getId(), user.getEmail(), user.getFullName(), user.getRole(), jwt.token(user));
    }
}

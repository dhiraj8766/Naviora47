package com.naviora.security;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;
import javax.crypto.spec.SecretKeySpec;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import com.naviora.domain.UserAccount;
@Configuration
public class LocalJwtService {
 private final byte[] key;
 public LocalJwtService(@Value("${NAVIORA_JWT_SECRET:}") String configured,@Value("${spring.profiles.active:local}") String profile){
  if(configured.isBlank()){if(profile.contains("prod"))throw new IllegalStateException("NAVIORA_JWT_SECRET must be configured for production.");key=new byte[64];new java.security.SecureRandom().nextBytes(key);}else{key=configured.getBytes(StandardCharsets.UTF_8);if(key.length<32)throw new IllegalStateException("NAVIORA_JWT_SECRET must contain at least 32 bytes.");}
 }
 @Bean public JwtEncoder jwtEncoder(){return new NimbusJwtEncoder(new ImmutableSecret<>(key));}
 @Bean public JwtDecoder jwtDecoder(){return NimbusJwtDecoder.withSecretKey(new SecretKeySpec(key,"HmacSHA256")).macAlgorithm(MacAlgorithm.HS256).build();}
 public String token(UserAccount user){Instant now=Instant.now();return jwtEncoder().encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(),JwtClaimsSet.builder().issuer("naviora").subject(user.getId().toString()).issuedAt(now).expiresAt(now.plusSeconds(3600)).claim("role",user.getRole()).build())).getTokenValue();}
}

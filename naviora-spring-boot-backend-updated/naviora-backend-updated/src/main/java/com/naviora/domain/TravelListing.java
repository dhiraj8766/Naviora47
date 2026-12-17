package com.naviora.domain;
import java.util.UUID;
import java.time.OffsetDateTime;
import java.math.BigDecimal;
import jakarta.persistence.*;
import lombok.*;
@Entity @Table(name="travel_listings") @Getter @Setter @NoArgsConstructor
public class TravelListing {
 @Id @GeneratedValue private UUID id;
 @Column(nullable=false,length=20) private String kind;
 @Column(nullable=false,length=120) private String name;
 @Column(nullable=false,length=160) private String location;
 @Column(length=4000) private String description;
 @Column(name="image_url",length=2000) private String imageUrl;
 @Column(length=80) private String category;
 @Column(nullable=false,precision=12,scale=2) private BigDecimal price = BigDecimal.ZERO;
 @Column(name="booking_url",length=2000) private String bookingUrl;
 @Column(name="created_at",nullable=false) private OffsetDateTime createdAt;
 @PrePersist void defaults() { if(createdAt==null) createdAt=OffsetDateTime.now(java.time.ZoneOffset.UTC); }
}

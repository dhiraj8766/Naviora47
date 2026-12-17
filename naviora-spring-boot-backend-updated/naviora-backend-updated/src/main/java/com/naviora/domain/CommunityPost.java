package com.naviora.domain;
import java.util.UUID;
import java.time.OffsetDateTime;
import jakarta.persistence.*;
import lombok.*;
@Entity @Table(name="community_posts") @Getter @Setter @NoArgsConstructor
public class CommunityPost {
 @Id @GeneratedValue private UUID id;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="owner_id") private UserAccount owner;
 @Column(nullable=false,length=5000) private String content;
 @Column(length=160) private String location;
 @Column(name="image_url",length=2000) private String imageUrl;
 @Column(name="created_at",nullable=false) private OffsetDateTime createdAt;
 @Column(name="updated_at",nullable=false) private OffsetDateTime updatedAt;
 @PrePersist void create(){createdAt=OffsetDateTime.now(java.time.ZoneOffset.UTC);updatedAt=createdAt;}
 @PreUpdate void update(){updatedAt=OffsetDateTime.now(java.time.ZoneOffset.UTC);}
}

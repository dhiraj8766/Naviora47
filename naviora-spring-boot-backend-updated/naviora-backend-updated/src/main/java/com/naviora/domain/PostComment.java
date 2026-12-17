package com.naviora.domain;
import java.util.UUID;
import java.time.OffsetDateTime;
import jakarta.persistence.*;
import lombok.*;
@Entity @Table(name="post_comments") @Getter @Setter @NoArgsConstructor
public class PostComment {
 @Id @GeneratedValue private UUID id;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="post_id") private CommunityPost post;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="user_id") private UserAccount user;
 @Column(nullable=false,length=2000) private String content;
 @Column(name="created_at",nullable=false) private OffsetDateTime createdAt;
 @PrePersist void create(){createdAt=OffsetDateTime.now(java.time.ZoneOffset.UTC);}
}

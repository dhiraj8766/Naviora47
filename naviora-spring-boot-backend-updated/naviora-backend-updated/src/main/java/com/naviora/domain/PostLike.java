package com.naviora.domain;
import java.util.UUID;
import jakarta.persistence.*;
import lombok.*;
@Entity @Table(name="post_likes",uniqueConstraints=@UniqueConstraint(columnNames={"post_id","user_id"})) @Getter @Setter @NoArgsConstructor
public class PostLike {
 @Id @GeneratedValue private UUID id;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="post_id") private CommunityPost post;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="user_id") private UserAccount user;
}

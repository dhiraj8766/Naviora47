package com.naviora.controller;
import java.util.*;
import java.time.OffsetDateTime;
import com.naviora.domain.*;
import com.naviora.repository.*;
import com.naviora.security.CurrentUserService;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
@RestController @RequestMapping("/api/community") @Transactional
public class CommunityController {
 private final CommunityPostRepository posts; private final PostLikeRepository likes; private final PostCommentRepository comments; private final CurrentUserService current;
 public CommunityController(CommunityPostRepository p,PostLikeRepository l,PostCommentRepository c,CurrentUserService u){posts=p;likes=l;comments=c;current=u;}
 public record PostInput(@NotBlank @Size(max=5000) String content,@Size(max=160) String location,@Size(max=2000) String imageUrl){}
 public record CommentInput(@NotBlank @Size(max=2000) String content){}
 public record CommentView(UUID id,String author,String content,OffsetDateTime createdAt){}
 public record PostView(UUID id,UUID userId,String author,String content,String location,String imageUrl,OffsetDateTime createdAt,long likeCount,boolean liked,List<CommentView> comments){}
 private CommunityPost require(UUID id){return posts.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Post not found."));}
 private void own(CommunityPost p){if(!p.getOwner().getId().equals(current.currentUserId())&&!"ADMIN".equals(current.currentUser().getRole()))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"You can only change your own posts.");}
 private PostView view(CommunityPost p){UUID user=current.currentUserIdIfPresent();return new PostView(p.getId(),p.getOwner().getId(),p.getOwner().getFullName(),p.getContent(),p.getLocation(),p.getImageUrl(),p.getCreatedAt(),likes.countByPost_Id(p.getId()),user!=null&&likes.findByPost_IdAndUser_Id(p.getId(),user).isPresent(),comments.findAllByPost_IdOrderByCreatedAtAsc(p.getId()).stream().map(c->new CommentView(c.getId(),c.getUser().getFullName(),c.getContent(),c.getCreatedAt())).toList());}
 @GetMapping public List<PostView> list(@RequestParam(defaultValue="0") int page){return posts.findAll(PageRequest.of(Math.max(0,page),20,Sort.by(Sort.Direction.DESC,"createdAt"))).map(this::view).getContent();}
 private PostView save(CommunityPost p,PostInput b){if(b.imageUrl()!=null&&!b.imageUrl().isBlank()&&!b.imageUrl().startsWith("https://"))throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Image links must use HTTPS.");p.setContent(b.content().trim());p.setLocation(b.location());p.setImageUrl(b.imageUrl());return view(posts.saveAndFlush(p));}
 @PostMapping public ResponseEntity<PostView> create(@Valid @RequestBody PostInput b){CommunityPost p=new CommunityPost();p.setOwner(current.currentUser());return ResponseEntity.status(201).body(save(p,b));}
 @PutMapping("/{id}") public PostView update(@PathVariable UUID id,@Valid @RequestBody PostInput b){CommunityPost p=require(id);own(p);return save(p,b);}
 @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable UUID id){CommunityPost p=require(id);own(p);posts.delete(p);return ResponseEntity.noContent().build();}
 @PostMapping("/{id}/like") public PostView like(@PathVariable UUID id){CommunityPost p=require(id);UserAccount u=current.currentUser();Optional<PostLike> old=likes.findByPost_IdAndUser_Id(id,u.getId());if(old.isPresent())likes.delete(old.get());else{PostLike l=new PostLike();l.setPost(p);l.setUser(u);likes.save(l);}likes.flush();return view(p);}
 @PostMapping("/{id}/comments") public PostView comment(@PathVariable UUID id,@Valid @RequestBody CommentInput b){CommunityPost p=require(id);PostComment c=new PostComment();c.setPost(p);c.setUser(current.currentUser());c.setContent(b.content().trim());comments.saveAndFlush(c);return view(p);}
}

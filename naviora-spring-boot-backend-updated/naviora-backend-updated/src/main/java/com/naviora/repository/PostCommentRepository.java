package com.naviora.repository;
import com.naviora.domain.PostComment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface PostCommentRepository extends JpaRepository<PostComment,UUID> {List<PostComment> findAllByPost_IdOrderByCreatedAtAsc(UUID post);}

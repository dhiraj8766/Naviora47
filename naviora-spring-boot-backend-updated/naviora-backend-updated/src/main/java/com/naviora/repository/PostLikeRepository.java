package com.naviora.repository;
import com.naviora.domain.PostLike;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface PostLikeRepository extends JpaRepository<PostLike,UUID> {Optional<PostLike> findByPost_IdAndUser_Id(UUID post,UUID user);long countByPost_Id(UUID post);}

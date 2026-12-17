package com.naviora.repository;
import com.naviora.domain.CommunityPost;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;
public interface CommunityPostRepository extends JpaRepository<CommunityPost,UUID> {}

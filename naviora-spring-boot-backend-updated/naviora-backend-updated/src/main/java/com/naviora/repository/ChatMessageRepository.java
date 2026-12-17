package com.naviora.repository;

import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.naviora.domain.ChatMessage;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, UUID> {
    List<ChatMessage> findByOwner_IdOrderByCreatedAtDesc(UUID ownerId, Pageable pageable);

    @Modifying
    @Query("delete from ChatMessage message where message.owner.id = :ownerId")
    void deleteAllForOwner(@Param("ownerId") UUID ownerId);
}

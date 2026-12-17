package com.naviora.repository;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import com.naviora.domain.GuideBooking;

public interface GuideBookingRepository extends JpaRepository<GuideBooking, UUID> {
    List<GuideBooking> findAllByOwner_IdOrderByCreatedAtDesc(UUID ownerId);
}

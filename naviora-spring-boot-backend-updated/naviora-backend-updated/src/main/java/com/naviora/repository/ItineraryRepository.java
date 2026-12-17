package com.naviora.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import com.naviora.domain.Itinerary;

public interface ItineraryRepository extends JpaRepository<Itinerary, UUID> {
    List<Itinerary> findAllByOwner_IdOrderByCreatedAtDesc(UUID ownerId);
    Optional<Itinerary> findByIdAndOwner_Id(UUID id, UUID ownerId);
    Optional<Itinerary> findByIdAndOwnerIsNull(UUID id);
}

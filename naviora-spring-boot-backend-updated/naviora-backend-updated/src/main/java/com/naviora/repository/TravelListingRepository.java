package com.naviora.repository;
import com.naviora.domain.TravelListing;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface TravelListingRepository extends JpaRepository<TravelListing,UUID> { List<TravelListing> findAllByKindOrderByNameAsc(String kind); }

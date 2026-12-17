package com.naviora.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.naviora.domain.Destination;

public interface DestinationRepository extends JpaRepository<Destination, String> {
    List<Destination> findAllByOrderByNameAsc();
    List<Destination> findByNameContainingIgnoreCaseOrCountryContainingIgnoreCaseOrderByNameAsc(String name, String country);
}

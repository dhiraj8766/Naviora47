package com.naviora.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.naviora.domain.MapRegion;

public interface MapRegionRepository extends JpaRepository<MapRegion, String> { }

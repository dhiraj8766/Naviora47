package com.naviora.repository;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import com.naviora.domain.OfflineMapCache;

public interface OfflineMapCacheRepository extends JpaRepository<OfflineMapCache, UUID> { }

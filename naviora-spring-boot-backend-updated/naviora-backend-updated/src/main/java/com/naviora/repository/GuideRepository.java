package com.naviora.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.naviora.domain.Guide;

public interface GuideRepository extends JpaRepository<Guide, String> {
    java.util.Optional<Guide> findFirstByNameIgnoreCase(String name);
}

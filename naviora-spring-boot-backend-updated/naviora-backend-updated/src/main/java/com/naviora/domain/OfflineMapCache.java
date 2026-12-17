package com.naviora.domain;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.UUID;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "offline_map_caches")
@Getter
@Setter
@NoArgsConstructor
public class OfflineMapCache {
    @Id
    @GeneratedValue
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_id", nullable = false)
    private UserAccount owner;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "region_id")
    private MapRegion region;

    @Column(name = "region_name", nullable = false, length = 120)
    private String regionName;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    @Column(nullable = false)
    private Integer zoom;

    @Column(name = "estimated_tile_count", nullable = false)
    private Integer estimatedTileCount;

    @Column(nullable = false, length = 24)
    private String status;

    @Column(name = "requested_at", nullable = false)
    private OffsetDateTime requestedAt;

    @PrePersist
    void setDefaults() {
        if (requestedAt == null) requestedAt = OffsetDateTime.now(ZoneOffset.UTC);
        if (status == null) status = "REQUESTED";
    }
}

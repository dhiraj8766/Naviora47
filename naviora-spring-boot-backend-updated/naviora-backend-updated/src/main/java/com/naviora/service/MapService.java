package com.naviora.service;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.naviora.domain.MapRegion;
import com.naviora.domain.OfflineMapCache;
import com.naviora.dto.MapCacheRequest;
import com.naviora.dto.MapCacheResponse;
import com.naviora.dto.MapRegionResponse;
import com.naviora.repository.MapRegionRepository;
import com.naviora.repository.OfflineMapCacheRepository;
import com.naviora.security.CurrentUserService;

@Service
public class MapService {
    private final MapRegionRepository regions;
    private final OfflineMapCacheRepository caches;
    private final CurrentUserService currentUser;

    public MapService(MapRegionRepository regions, OfflineMapCacheRepository caches, CurrentUserService currentUser) {
        this.regions = regions;
        this.caches = caches;
        this.currentUser = currentUser;
    }

    @Transactional(readOnly = true)
    public List<MapRegionResponse> regions() {
        return regions.findAll(Sort.by(Sort.Direction.ASC, "name")).stream()
                .map(region -> new MapRegionResponse(region.getId(), region.getName(), region.getCountry(),
                        region.getLatitude(), region.getLongitude(), region.getZoom())).toList();
    }

    @Transactional
    public MapCacheResponse requestCache(MapCacheRequest request) {
        MapRegion region = null;
        if (request.regionId() != null && !request.regionId().isBlank()) {
            region = regions.findById(request.regionId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Map region not found."));
        }
        int exponent = Math.min(3, 19 - request.zoom());
        int tileEstimate = 36 * (1 << exponent);
        OfflineMapCache cache = new OfflineMapCache();
        cache.setOwner(currentUser.currentUser());
        cache.setRegion(region);
        cache.setRegionName(region == null ? request.name().trim() : region.getName());
        cache.setLatitude(request.latitude());
        cache.setLongitude(request.longitude());
        cache.setZoom(request.zoom());
        cache.setEstimatedTileCount(tileEstimate);
        cache.setStatus("REQUESTED");
        return toResponse(caches.save(cache));
    }

    private MapCacheResponse toResponse(OfflineMapCache cache) {
        return new MapCacheResponse(cache.getId(), cache.getRegionName(), cache.getLatitude(),
                cache.getLongitude(), cache.getZoom(), cache.getEstimatedTileCount(),
                cache.getStatus(), cache.getRequestedAt());
    }
}

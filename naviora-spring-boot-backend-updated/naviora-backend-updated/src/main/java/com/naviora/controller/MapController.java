package com.naviora.controller;

import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.naviora.dto.MapCacheRequest;
import com.naviora.dto.MapCacheResponse;
import com.naviora.dto.MapRegionResponse;
import com.naviora.service.MapService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/maps")
public class MapController {
    private final MapService maps;

    public MapController(MapService maps) {
        this.maps = maps;
    }

    @GetMapping("/regions")
    public List<MapRegionResponse> regions() {
        return maps.regions();
    }

    @PostMapping("/download-cache")
    public ResponseEntity<MapCacheResponse> requestCache(@Valid @RequestBody MapCacheRequest request) {
        return ResponseEntity.accepted().body(maps.requestCache(request));
    }
}

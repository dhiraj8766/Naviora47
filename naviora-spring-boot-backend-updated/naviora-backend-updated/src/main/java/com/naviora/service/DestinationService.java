package com.naviora.service;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.naviora.domain.Destination;
import com.naviora.dto.DestinationResponse;
import com.naviora.repository.DestinationRepository;

@Service
public class DestinationService {
    private final DestinationRepository destinations;

    public DestinationService(DestinationRepository destinations) {
        this.destinations = destinations;
    }

    @Transactional(readOnly = true)
    public List<DestinationResponse> list(String search) {
        List<Destination> matches = search == null || search.isBlank()
                ? destinations.findAllByOrderByNameAsc()
                : destinations.findByNameContainingIgnoreCaseOrCountryContainingIgnoreCaseOrderByNameAsc(
                        search.trim(), search.trim());
        return matches.stream().map(destination -> new DestinationResponse(destination.getId(),
                destination.getName(), destination.getCountry(), destination.getRating(),
                destination.getBudgetFrom(), destination.getCurrency(), destination.getBestTime(),
                destination.getTag(), destination.getImageUrl())).toList();
    }
}

package com.naviora.domain;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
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
@Table(name = "itineraries")
@Getter
@Setter
@NoArgsConstructor
public class Itinerary {
    @Id
    @GeneratedValue
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_id")
    private UserAccount owner;

    @Column(nullable = false, length = 120)
    private String destination;

    @Column(nullable = false)
    private Integer days;

    @Column(length = 80)
    private String budget;

    @Column(nullable = false)
    private Integer travelers;

    @ElementCollection
    @CollectionTable(name = "itinerary_interests", joinColumns = @JoinColumn(name = "itinerary_id"))
    @Column(name = "interest", nullable = false, length = 40)
    private List<String> interests = new ArrayList<>();

    @Column(name = "itinerary_text", nullable = false, length = 20000)
    private String itineraryText;

    @Column(length = 5000)
    private String preferences;

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    @PrePersist
    void setDefaults() {
        if (createdAt == null) createdAt = OffsetDateTime.now(ZoneOffset.UTC);
        if (interests == null) interests = new ArrayList<>();
    }
}

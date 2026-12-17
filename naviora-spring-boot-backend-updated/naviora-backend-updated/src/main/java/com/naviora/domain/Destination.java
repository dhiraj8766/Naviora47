package com.naviora.domain;

import java.math.BigDecimal;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "destinations")
@Getter
@Setter
@NoArgsConstructor
public class Destination {
    @Id
    private String id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, length = 120)
    private String country;

    @Column(nullable = false, precision = 3, scale = 2)
    private BigDecimal rating;

    @Column(name = "budget_from", nullable = false, precision = 12, scale = 2)
    private BigDecimal budgetFrom;

    @Column(nullable = false, length = 3)
    private String currency;

    @Column(name = "best_time", nullable = false, length = 80)
    private String bestTime;

    @Column(nullable = false, length = 60)
    private String tag;

    @Column(name = "image_url", length = 1000)
    private String imageUrl;
}

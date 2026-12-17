package com.naviora.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import com.naviora.domain.Expense;

public interface ExpenseRepository extends JpaRepository<Expense, UUID> {
    List<Expense> findAllByOwner_IdOrderBySpentAtDescCreatedAtDesc(UUID ownerId);
    Optional<Expense> findByIdAndOwner_Id(UUID id, UUID ownerId);
}

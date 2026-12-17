package com.naviora.service;

import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.naviora.domain.Expense;
import com.naviora.dto.ExpenseRequest;
import com.naviora.dto.ExpenseResponse;
import com.naviora.repository.ExpenseRepository;
import com.naviora.security.CurrentUserService;

@Service
public class ExpenseService {
    private final ExpenseRepository expenses;
    private final CurrentUserService currentUser;

    public ExpenseService(ExpenseRepository expenses, CurrentUserService currentUser) {
        this.expenses = expenses;
        this.currentUser = currentUser;
    }

    @Transactional(readOnly = true)
    public List<ExpenseResponse> list() {
        UUID ownerId = currentUser.currentUserId();
        return expenses.findAllByOwner_IdOrderBySpentAtDescCreatedAtDesc(ownerId).stream()
                .map(this::toResponse).toList();
    }

    @Transactional
    public ExpenseResponse create(ExpenseRequest request) {
        Expense expense = new Expense();
        expense.setOwner(currentUser.currentUser());
        expense.setTripName(blankToNull(request.tripName()));
        expense.setCategory(request.category().trim());
        expense.setDescription(blankToNull(request.description()));
        expense.setAmount(request.amount());
        expense.setCurrency(request.currency() == null || request.currency().isBlank()
                ? "INR" : request.currency().toUpperCase());
        expense.setSpentAt(request.spentAt() == null ? LocalDate.now(ZoneOffset.UTC) : request.spentAt());
        return toResponse(expenses.save(expense));
    }

    @Transactional
    public ExpenseResponse update(UUID id, ExpenseRequest request) {
        Expense expense = expenses.findByIdAndOwner_Id(id, currentUser.currentUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Expense not found."));
        expense.setTripName(blankToNull(request.tripName()));
        expense.setCategory(request.category().trim()); expense.setDescription(blankToNull(request.description()));
        expense.setAmount(request.amount()); expense.setCurrency(request.currency()==null?"INR":request.currency().toUpperCase(java.util.Locale.ROOT));
        expense.setSpentAt(request.spentAt()==null?LocalDate.now(ZoneOffset.UTC):request.spentAt());
        return toResponse(expenses.save(expense));
    }

    @Transactional
    public void delete(UUID id) {
        UUID ownerId = currentUser.currentUserId();
        Expense expense = expenses.findByIdAndOwner_Id(id, ownerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Expense not found."));
        expenses.delete(expense);
    }

    private ExpenseResponse toResponse(Expense expense) {
        return new ExpenseResponse(expense.getId(), expense.getTripName(), expense.getCategory(),
                expense.getDescription(), expense.getAmount(), expense.getCurrency(),
                expense.getSpentAt(), expense.getCreatedAt());
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}

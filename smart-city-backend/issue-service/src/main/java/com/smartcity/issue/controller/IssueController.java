package com.smartcity.issue.controller;

import com.smartcity.issue.config.JwtUtil;
import com.smartcity.issue.dto.CreateIssueRequest;
import com.smartcity.issue.dto.IssueResponse;
import com.smartcity.issue.dto.UpdateIssueRequest;
import com.smartcity.issue.entity.IssueCategory;
import com.smartcity.issue.entity.IssueStatus;
import com.smartcity.issue.service.IssueService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/issues")
@RequiredArgsConstructor
public class IssueController {

    private final IssueService issueService;
    private final JwtUtil jwtUtil;

    @PostMapping
    public ResponseEntity<IssueResponse> createIssue(
            @Valid @RequestBody CreateIssueRequest request,
            @RequestHeader("Authorization") String authHeader,
            @RequestHeader("X-Auth-User") String userEmail) {

        String token = authHeader.substring(7);
        Long userId = jwtUtil.extractUserId(token);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(issueService.createIssue(request, userId, userEmail));
    }

    @GetMapping("/{id}")
    public ResponseEntity<IssueResponse> getIssueById(@PathVariable Long id) {
        return ResponseEntity.ok(issueService.getIssueById(id));
    }

    @GetMapping
    public ResponseEntity<Page<IssueResponse>> getAllIssues(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(required = false) IssueStatus status,
            @RequestParam(required = false) IssueCategory category) {

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, sortBy));

        if (status != null && category != null) {
            return ResponseEntity.ok(
                    issueService.getIssuesByStatus(status, pageable)
            );
        }
        if (status != null) return ResponseEntity.ok(issueService.getIssuesByStatus(status, pageable));
        if (category != null) return ResponseEntity.ok(issueService.getIssuesByCategory(category, pageable));

        return ResponseEntity.ok(issueService.getAllIssues(pageable));
    }

    @GetMapping("/my-issues")
    public ResponseEntity<Page<IssueResponse>> getMyIssues(
            @RequestHeader("Authorization") String authHeader,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        String token = authHeader.substring(7);
        Long userId = jwtUtil.extractUserId(token);
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(issueService.getIssuesByUser(userId, pageable));
    }

    @PutMapping("/{id}")
    public ResponseEntity<IssueResponse> updateIssue(
            @PathVariable Long id,
            @RequestBody UpdateIssueRequest request) {
        return ResponseEntity.ok(issueService.updateIssue(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteIssue(@PathVariable Long id) {
        issueService.deleteIssue(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/stats/status-counts")
    public ResponseEntity<Map<String, Long>> getStatusCounts() {
        return ResponseEntity.ok(issueService.getStatusCounts());
    }
}
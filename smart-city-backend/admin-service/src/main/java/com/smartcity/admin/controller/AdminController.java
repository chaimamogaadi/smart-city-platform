package com.smartcity.admin.controller;

import com.smartcity.admin.dto.AuditLogResponse;
import com.smartcity.admin.dto.DashboardStatsResponse;
import com.smartcity.admin.service.AdminDashboardService;
import com.smartcity.admin.service.AuditLogService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@Slf4j
public class AdminController {

    private final AdminDashboardService dashboardService;
    private final AuditLogService auditLogService;

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardStatsResponse> getDashboard(
            @RequestHeader(value = "Authorization", required = false)
            String authHeader) {
        try {
            return ResponseEntity.ok(dashboardService.getDashboardStats(authHeader));
        } catch (Exception e) {
            log.error("Dashboard error: {}", e.getMessage());
            return ResponseEntity.ok(DashboardStatsResponse.builder()
                    .totalUsers(0).totalIssues(0)
                    .pendingIssues(0).resolvedIssues(0).inProgressIssues(0)
                    .build());
        }
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<Page<AuditLogResponse>> getAuditLogs(
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(
                page, Math.min(size, 50),
                Sort.by(Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(auditLogService.getAll(pageable));
    }

    @GetMapping("/audit-logs/admin/{adminId}")
    public ResponseEntity<Page<AuditLogResponse>> getByAdmin(
            @PathVariable Long adminId,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, Math.min(size, 50));
        return ResponseEntity.ok(auditLogService.getByAdmin(adminId, pageable));
    }
}
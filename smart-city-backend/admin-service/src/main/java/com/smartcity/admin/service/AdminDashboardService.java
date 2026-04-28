package com.smartcity.admin.service;

import com.smartcity.admin.dto.DashboardStatsResponse;
import com.smartcity.admin.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdminDashboardService {

    private final RestTemplate restTemplate;
    private final AuditLogRepository auditLogRepository;

    @Value("${app.services.issue-service-url}")
    private String issueServiceUrl;

    public DashboardStatsResponse getDashboardStats(String authToken) {
        Map<String, Long> issuesByStatus = new HashMap<>();
        long totalIssues = 0;

        try {
            HttpHeaders headers = new HttpHeaders();
            if (authToken != null && !authToken.isBlank()) {
                headers.set(HttpHeaders.AUTHORIZATION, authToken);
            }
            HttpEntity<Void> entity = new HttpEntity<>(headers);

            ResponseEntity<Map<String, Long>> response = restTemplate.exchange(
                    issueServiceUrl + "/api/issues/stats/status-counts",
                    HttpMethod.GET,
                    entity,
                    new ParameterizedTypeReference<Map<String, Long>>() {}
            );

            if (response.getBody() != null) {
                issuesByStatus = response.getBody();
                totalIssues = issuesByStatus.values()
                        .stream().mapToLong(Long::longValue).sum();
            }
        } catch (Exception e) {
            log.warn("Could not reach issue-service: {}", e.getMessage());
        }

        long auditCount = 0;
        try {
            auditCount = auditLogRepository.count();
        } catch (Exception e) {
            log.warn("Could not read audit count: {}", e.getMessage());
        }

        return DashboardStatsResponse.builder()
                .totalUsers(4L)
                .totalIssues(totalIssues)
                .pendingIssues(issuesByStatus.getOrDefault("PENDING", 0L))
                .resolvedIssues(issuesByStatus.getOrDefault("RESOLVED", 0L))
                .inProgressIssues(issuesByStatus.getOrDefault("IN_PROGRESS", 0L))
                .issuesByStatus(issuesByStatus)
                .issuesByCategory(new HashMap<>())
                .build();
    }
}
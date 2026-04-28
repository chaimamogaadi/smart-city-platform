package com.smartcity.admin.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsResponse {
    private long totalUsers;
    private long totalIssues;
    private long pendingIssues;
    private long resolvedIssues;
    private long inProgressIssues;
    private Map<String, Long> issuesByStatus;
    private Map<String, Long> issuesByCategory;
}
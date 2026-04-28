package com.smartcity.issue.dto;

import com.smartcity.issue.entity.IssueCategory;
import com.smartcity.issue.entity.IssuePriority;
import com.smartcity.issue.entity.IssueStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IssueResponse {
    private Long id;
    private String title;
    private String description;
    private IssueCategory category;
    private IssueStatus status;
    private IssuePriority priority;
    private String location;
    private Double latitude;
    private Double longitude;
    private Long reportedByUserId;
    private String reportedByEmail;
    private String imageUrl;
    private String adminNotes;
    private Long assignedToUserId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime resolvedAt;
}
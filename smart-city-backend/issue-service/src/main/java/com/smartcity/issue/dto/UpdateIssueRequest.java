package com.smartcity.issue.dto;

import com.smartcity.issue.entity.IssuePriority;
import com.smartcity.issue.entity.IssueStatus;
import lombok.Data;

@Data
public class UpdateIssueRequest {
    private IssueStatus status;
    private IssuePriority priority;
    private String adminNotes;
    private Long assignedToUserId;
}
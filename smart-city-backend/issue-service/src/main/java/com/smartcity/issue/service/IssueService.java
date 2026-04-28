package com.smartcity.issue.service;

import com.smartcity.issue.client.NotificationClient;
import com.smartcity.issue.dto.CreateIssueRequest;
import com.smartcity.issue.dto.IssueResponse;
import com.smartcity.issue.dto.UpdateIssueRequest;
import com.smartcity.issue.entity.Issue;
import com.smartcity.issue.entity.IssueCategory;
import com.smartcity.issue.entity.IssueStatus;
import com.smartcity.issue.repository.IssueRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class IssueService {

    private final IssueRepository issueRepository;
    private final NotificationClient notificationClient;

    public IssueResponse createIssue(CreateIssueRequest request, Long userId, String userEmail) {
        Issue issue = Issue.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .category(request.getCategory())
                .priority(request.getPriority())
                .location(request.getLocation())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .imageUrl(request.getImageUrl())
                .reportedByUserId(userId)
                .reportedByEmail(userEmail)
                .build();

        return mapToResponse(issueRepository.save(issue));
    }

    public IssueResponse getIssueById(Long id) {
        return mapToResponse(findById(id));
    }

    public Page<IssueResponse> getAllIssues(Pageable pageable) {
        return issueRepository.findAll(pageable).map(this::mapToResponse);
    }

    public Page<IssueResponse> getIssuesByUser(Long userId, Pageable pageable) {
        return issueRepository.findByReportedByUserId(userId, pageable).map(this::mapToResponse);
    }

    public Page<IssueResponse> getIssuesByStatus(IssueStatus status, Pageable pageable) {
        return issueRepository.findByStatus(status, pageable).map(this::mapToResponse);
    }

    public Page<IssueResponse> getIssuesByCategory(IssueCategory category, Pageable pageable) {
        return issueRepository.findByCategory(category, pageable).map(this::mapToResponse);
    }

    public IssueResponse updateIssue(Long id, UpdateIssueRequest request) {
        Issue issue = findById(id);
        IssueStatus previousStatus = issue.getStatus();

        if (request.getStatus() != null) {
            issue.setStatus(request.getStatus());
            if (request.getStatus() == IssueStatus.RESOLVED) {
                issue.setResolvedAt(LocalDateTime.now());
            }
        }
        if (request.getPriority() != null) issue.setPriority(request.getPriority());
        if (request.getAdminNotes() != null) issue.setAdminNotes(request.getAdminNotes());
        if (request.getAssignedToUserId() != null) issue.setAssignedToUserId(request.getAssignedToUserId());

        Issue saved = issueRepository.save(issue);

        if (request.getStatus() != null && request.getStatus() != previousStatus) {
            notificationClient.sendIssueStatusNotification(
                    saved.getReportedByUserId(),
                    saved.getReportedByEmail(),
                    saved.getTitle(),
                    saved.getStatus().name());
        }

        return mapToResponse(saved);
    }

    public void deleteIssue(Long id) {
        issueRepository.delete(findById(id));
    }

    public Map<String, Long> getStatusCounts() {
        return Map.of(
                "PENDING", issueRepository.countByStatus(IssueStatus.PENDING),
                "UNDER_REVIEW", issueRepository.countByStatus(IssueStatus.UNDER_REVIEW),
                "IN_PROGRESS", issueRepository.countByStatus(IssueStatus.IN_PROGRESS),
                "RESOLVED", issueRepository.countByStatus(IssueStatus.RESOLVED),
                "REJECTED", issueRepository.countByStatus(IssueStatus.REJECTED)
        );
    }

    private Issue findById(Long id) {
        return issueRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Issue not found: " + id));
    }

    private IssueResponse mapToResponse(Issue issue) {
        return IssueResponse.builder()
                .id(issue.getId())
                .title(issue.getTitle())
                .description(issue.getDescription())
                .category(issue.getCategory())
                .status(issue.getStatus())
                .priority(issue.getPriority())
                .location(issue.getLocation())
                .latitude(issue.getLatitude())
                .longitude(issue.getLongitude())
                .reportedByUserId(issue.getReportedByUserId())
                .reportedByEmail(issue.getReportedByEmail())
                .imageUrl(issue.getImageUrl())
                .adminNotes(issue.getAdminNotes())
                .assignedToUserId(issue.getAssignedToUserId())
                .createdAt(issue.getCreatedAt())
                .updatedAt(issue.getUpdatedAt())
                .resolvedAt(issue.getResolvedAt())
                .build();
    }
}
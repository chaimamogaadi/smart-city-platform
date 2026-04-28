package com.smartcity.issue.repository;

import com.smartcity.issue.entity.Issue;
import com.smartcity.issue.entity.IssueCategory;
import com.smartcity.issue.entity.IssueStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface IssueRepository extends JpaRepository<Issue, Long> {

    Page<Issue> findByReportedByUserId(Long userId, Pageable pageable);

    Page<Issue> findByStatus(IssueStatus status, Pageable pageable);

    Page<Issue> findByCategory(IssueCategory category, Pageable pageable);

    Page<Issue> findByStatusAndCategory(IssueStatus status, IssueCategory category, Pageable pageable);

    List<Issue> findByReportedByUserIdOrderByCreatedAtDesc(Long userId);

    long countByStatus(IssueStatus status);
}
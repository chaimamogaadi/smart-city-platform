package com.smartcity.admin.repository;

import com.smartcity.admin.entity.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    Page<AuditLog> findByAdminUserId(Long adminUserId, Pageable pageable);
    Page<AuditLog> findByTargetEntity(String targetEntity, Pageable pageable);
}
package com.smartcity.admin.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuditLogResponse {
    private Long id;
    private Long adminUserId;
    private String adminEmail;
    private String action;
    private String targetEntity;
    private Long targetId;
    private String details;
    private LocalDateTime createdAt;
}
package com.smartcity.notification.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.smartcity.notification.entity.NotificationType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationResponse {
    private Long id;
    private Long userId;
    private String title;
    private String message;
    private NotificationType type;

    @JsonProperty("read")
    private boolean read;

    private LocalDateTime createdAt;
}
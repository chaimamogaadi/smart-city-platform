package com.smartcity.notification.dto;

import com.smartcity.notification.entity.NotificationType;
import lombok.Data;

@Data
public class SendNotificationRequest {
    private Long userId;
    private String email;
    private String title;
    private String message;
    private NotificationType type;
}
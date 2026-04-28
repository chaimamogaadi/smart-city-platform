package com.smartcity.notification.service;

import com.smartcity.notification.dto.NotificationResponse;
import com.smartcity.notification.dto.SendNotificationRequest;
import com.smartcity.notification.entity.Notification;
import com.smartcity.notification.entity.NotificationType;
import com.smartcity.notification.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final EmailService emailService;

    public NotificationResponse sendNotification(SendNotificationRequest request) {
        NotificationType type = request.getType();
        if (type == null) {
            type = NotificationType.SYSTEM_ALERT;
        }

        Notification notification = Notification.builder()
                .userId(request.getUserId())
                .email(request.getEmail())
                .title(request.getTitle())
                .message(request.getMessage())
                .type(type)
                .build();

        Notification saved = notificationRepository.save(notification);

        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            emailService.sendEmail(
                    request.getEmail(),
                    request.getTitle(),
                    request.getMessage());
        }

        return mapToResponse(saved);
    }

    public List<NotificationResponse> getUserNotifications(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<NotificationResponse> getUnreadNotifications(Long userId) {
        return notificationRepository.findByUserIdAndIsReadFalse(userId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    @Transactional
    public void markAsRead(Long notificationId) {
        if (!notificationRepository.existsById(notificationId)) {
            throw new RuntimeException("Notification not found: " + notificationId);
        }
        notificationRepository.markAsReadById(notificationId);
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        notificationRepository.markAllAsReadByUserId(userId);
    }

    private NotificationResponse mapToResponse(Notification n) {
        return NotificationResponse.builder()
                .id(n.getId())
                .userId(n.getUserId())
                .title(n.getTitle())
                .message(n.getMessage())
                .type(n.getType())
                .read(n.isRead())
                .createdAt(n.getCreatedAt())
                .build();
    }
}
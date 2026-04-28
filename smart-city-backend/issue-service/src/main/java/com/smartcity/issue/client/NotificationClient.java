package com.smartcity.issue.client;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class NotificationClient {

    private final RestTemplate restTemplate;

    @Value("${app.notification-service.url}")
    private String notificationServiceUrl;

    public void sendIssueStatusNotification(Long userId, String email,
                                            String issueTitle, String newStatus) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            Map<String, Object> payload = new HashMap<>();
            payload.put("userId", userId);
            payload.put("email", email);
            payload.put("title", "Issue Status Update");
            payload.put("message", "Your issue '" + issueTitle + "' status changed to: " + newStatus);
            payload.put("type", "ISSUE_STATUS_CHANGE");

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(payload, headers);
            restTemplate.postForEntity(
                    notificationServiceUrl + "/api/notifications/send",
                    entity,
                    Void.class);
        } catch (Exception e) {
            log.error("Failed to send notification for user {}: {}", userId, e.getMessage());
        }
    }
}
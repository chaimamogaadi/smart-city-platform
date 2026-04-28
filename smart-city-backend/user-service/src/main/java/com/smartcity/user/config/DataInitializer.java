package com.smartcity.user.config;

import com.smartcity.user.entity.Role;
import com.smartcity.user.entity.User;
import com.smartcity.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.DependsOn;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        try {
            seedUser("admin@smartcity.com",       "Admin@1234",  "System Administrator", "+1-000-000-0001", Role.ROLE_ADMIN);
            seedUser("moderator@smartcity.com",   "Mod@1234",    "City Moderator",       "+1-000-000-0002", Role.ROLE_MODERATOR);
            seedUser("citizen@smartcity.com",     "User@1234",   "Demo Citizen",         "+1-000-000-0003", Role.ROLE_USER);
        } catch (Exception e) {
            log.error("DataInitializer failed — app will still start: {}", e.getMessage());
        }

        log.info("══════════════════════════════════════════════════");
        log.info("  ADMIN      admin@smartcity.com     / Admin@1234");
        log.info("  MODERATOR  moderator@smartcity.com / Mod@1234");
        log.info("  CITIZEN    citizen@smartcity.com   / User@1234");
        log.info("══════════════════════════════════════════════════");
    }

    private void seedUser(String email, String raw, String name, String phone, Role role) {
        try {
            if (userRepository.existsByEmail(email)) {
                log.info("Skipping existing account: {}", email);
                return;
            }
            User user = User.builder()
                    .email(email)
                    .password(passwordEncoder.encode(raw))
                    .fullName(name)
                    .phone(phone)
                    .role(role)
                    .build();
            userRepository.save(user);
            log.info("Seeded {} → {}", role, email);
        } catch (Exception e) {
            log.error("Failed to seed {}: {}", email, e.getMessage());
        }
    }
}
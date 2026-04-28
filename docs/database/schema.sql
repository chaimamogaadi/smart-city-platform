-- ═══════════════════════════════════════════════════════════════════
--  SMART CITY PLATFORM — DATABASE SCHEMA
--  Author : Chaima Mogaadi
--  Version: 1.0.0
--
--  Databases:
--    1. users_db          → User accounts and roles
--    2. issues_db         → City issue reports
--    3. notif_db          → In-app notifications
--    4. admin_db          → Admin audit logs
--
--  How to run:
--    phpMyAdmin → SQL tab → paste and execute
--    OR MySQL CLI: mysql -u root -p < schema.sql
-- ═══════════════════════════════════════════════════════════════════

SET FOREIGN_KEY_CHECKS = 0;


-- ═══════════════════════════════════════════════════════════════════
-- 1. USERS DATABASE
-- ═══════════════════════════════════════════════════════════════════

CREATE DATABASE IF NOT EXISTS users_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE users_db;

CREATE TABLE IF NOT EXISTS users (
    id          BIGINT          NOT NULL AUTO_INCREMENT,
    email       VARCHAR(100)    NOT NULL,
    password    VARCHAR(255)    NOT NULL,
    full_name   VARCHAR(100)    NOT NULL,
    phone       VARCHAR(20)     NULL,
    role        ENUM(
                    'ROLE_USER',
                    'ROLE_MODERATOR',
                    'ROLE_ADMIN'
                )               NOT NULL DEFAULT 'ROLE_USER',
    enabled     TINYINT(1)      NOT NULL DEFAULT 1,
    created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP
                                ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


-- ═══════════════════════════════════════════════════════════════════
-- 2. ISSUES DATABASE
-- ═══════════════════════════════════════════════════════════════════

CREATE DATABASE IF NOT EXISTS issues_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE issues_db;

CREATE TABLE IF NOT EXISTS issues (
    id                    BIGINT          NOT NULL AUTO_INCREMENT,
    title                 VARCHAR(200)    NOT NULL,
    description           TEXT            NOT NULL,
    category              ENUM(
                              'ROAD_DAMAGE',
                              'WATER_LEAK',
                              'ELECTRICITY',
                              'WASTE_MANAGEMENT',
                              'PUBLIC_SAFETY',
                              'PARKS_AND_GREEN',
                              'NOISE_COMPLAINT',
                              'OTHER'
                          )               NOT NULL,
    status                ENUM(
                              'PENDING',
                              'UNDER_REVIEW',
                              'IN_PROGRESS',
                              'RESOLVED',
                              'REJECTED',
                              'CLOSED'
                          )               NOT NULL DEFAULT 'PENDING',
    priority              ENUM(
                              'LOW',
                              'MEDIUM',
                              'HIGH',
                              'CRITICAL'
                          )               NOT NULL DEFAULT 'MEDIUM',
    location              VARCHAR(255)    NOT NULL,
    latitude              DOUBLE          NULL,
    longitude             DOUBLE          NULL,
    reported_by_user_id   BIGINT          NOT NULL,
    reported_by_email     VARCHAR(100)    NULL,
    image_url             VARCHAR(500)    NULL,
    admin_notes           TEXT            NULL,
    assigned_to_user_id   BIGINT          NULL,
    created_at            DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP
                                          ON UPDATE CURRENT_TIMESTAMP,
    resolved_at           DATETIME        NULL,

    PRIMARY KEY (id),
    INDEX idx_issues_status           (status),
    INDEX idx_issues_category         (category),
    INDEX idx_issues_priority         (priority),
    INDEX idx_issues_reported_by      (reported_by_user_id),
    INDEX idx_issues_assigned_to      (assigned_to_user_id),
    INDEX idx_issues_created_at       (created_at)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


-- ═══════════════════════════════════════════════════════════════════
-- 3. NOTIFICATIONS DATABASE
-- ═══════════════════════════════════════════════════════════════════

CREATE DATABASE IF NOT EXISTS notif_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE notif_db;

CREATE TABLE IF NOT EXISTS notifications (
    id          BIGINT          NOT NULL AUTO_INCREMENT,
    user_id     BIGINT          NOT NULL,
    email       VARCHAR(100)    NULL,
    title       VARCHAR(200)    NOT NULL,
    message     TEXT            NOT NULL,
    type        ENUM(
                    'ISSUE_STATUS_CHANGE',
                    'ISSUE_CREATED',
                    'ISSUE_ASSIGNED',
                    'SYSTEM_ALERT',
                    'ANNOUNCEMENT'
                )               NOT NULL DEFAULT 'SYSTEM_ALERT',
    is_read     TINYINT(1)      NOT NULL DEFAULT 0,
    created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    INDEX idx_notif_user_id           (user_id),
    INDEX idx_notif_user_is_read      (user_id, is_read),
    INDEX idx_notif_created_at        (created_at)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


-- ═══════════════════════════════════════════════════════════════════
-- 4. ADMIN DATABASE
-- ═══════════════════════════════════════════════════════════════════

CREATE DATABASE IF NOT EXISTS admin_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE admin_db;

CREATE TABLE IF NOT EXISTS audit_logs (
    id              BIGINT          NOT NULL AUTO_INCREMENT,
    admin_user_id   BIGINT          NOT NULL,
    admin_email     VARCHAR(100)    NULL,
    action          VARCHAR(100)    NOT NULL,
    target_entity   VARCHAR(100)    NULL,
    target_id       BIGINT          NULL,
    details         TEXT            NULL,
    created_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    INDEX idx_audit_admin_user_id     (admin_user_id),
    INDEX idx_audit_target_entity     (target_entity),
    INDEX idx_audit_created_at        (created_at)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


-- ═══════════════════════════════════════════════════════════════════
-- VERIFICATION
-- ═══════════════════════════════════════════════════════════════════

SET FOREIGN_KEY_CHECKS = 1;

-- Run these to confirm all tables were created successfully:
-- SELECT table_schema, table_name FROM information_schema.tables
-- WHERE table_schema IN ('users_db','issues_db','notif_db','admin_db')
-- ORDER BY table_schema, table_name;
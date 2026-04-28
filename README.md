<div align="center">

<img src="https://readme-typing-svg.demolab.com?font=Syne&weight=700&size=36&duration=3000&pause=1000&color=00D4FF&center=true&vCenter=true&width=600&lines=🏙️+Smart+City+Platform;Report.+Track.+Resolve." alt="Smart City Platform" />

<br/>

![Spring Boot](https://img.shields.io/badge/Spring_Boot_3.2-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![Java](https://img.shields.io/badge/Java_17-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Angular](https://img.shields.io/badge/Angular_18-DD0031?style=for-the-badge&logo=angular&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL_8-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)

<br/>

> **A production-grade microservices platform empowering citizens to report, track, and resolve city infrastructure problems — with real-time notifications, role-based access control, and a live admin operations dashboard.**

<br/>

[![License: MIT](https://img.shields.io/badge/License-MIT-cyan.svg?style=flat-square)](LICENSE)
![Status](https://img.shields.io/badge/Status-Production_Ready-10b981?style=flat-square)
![Architecture](https://img.shields.io/badge/Architecture-Microservices-6366f1?style=flat-square)
![Services](https://img.shields.io/badge/Services-6_Microservices-f59e0b?style=flat-square)

</div>

---

## 📸 Screenshots

<div align="center">

| Login | Register |
|:---:|:---:|
| ![Login](docs/screenshots/Login.PNG) | ![Register](docs/screenshots/Register.PNG) |

| Citizen Dashboard | Report an Issue |
|:---:|:---:|
| ![Citizen Dashboard](docs/screenshots/CitizentDashboard.PNG) | ![Report Issue](docs/screenshots/ReportIssue.PNG) |

| Issue List | Issue Details |
|:---:|:---:|
| ![Issues](docs/screenshots/Issues.PNG) | ![Issue Details](docs/screenshots/IssueDetails.PNG) |

| Notifications | Moderator Dashboard |
|:---:|:---:|
| ![Notifications](docs/screenshots/Notification.PNG) | ![Moderator Dashboard](docs/screenshots/ModeratorDashboard.PNG) |

| Admin Dashboard | Admin Panel |
|:---:|:---:|
| ![Admin Dashboard](docs/screenshots/AdminDashboard.PNG) | ![Admin Panel](docs/screenshots/AdminPanel.PNG) |

</div>

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Angular 18 Client                        │
│                    http://localhost:4200                      │
└───────────────────────────┬─────────────────────────────────┘
                            │ HTTP/REST
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                      API Gateway                             │
│               http://localhost:8080                          │
│        JWT Validation · CORS · Load Balancing                │
└──────┬──────────┬──────────┬──────────┬──────────┬──────────┘
       │          │          │          │          │
       ▼          ▼          ▼          ▼          ▼
   ┌───────┐ ┌───────┐ ┌───────┐ ┌───────┐ ┌───────┐
   │ User  │ │ Issue │ │Notif. │ │ Admin │ │Eureka │
   │ :8081 │ │ :8082 │ │ :8083 │ │ :8084 │ │ :8761 │
   └───┬───┘ └───┬───┘ └───┬───┘ └───┬───┘ └───────┘
       │         │         │         │
   ┌───▼───┐ ┌───▼───┐ ┌───▼───┐ ┌───▼───┐
   │users  │ │issues │ │notif  │ │admin  │
   │  _db  │ │  _db  │ │  _db  │ │  _db  │
   └───────┘ └───────┘ └───────┘ └───────┘
                    MySQL 8 · XAMPP
```

---

## 📁 Project Structure

```
smart-city-platform/
│
├── 📂 smart-city-backend/
│   ├── 📦 eureka-server/          # Netflix Eureka — Service Discovery   :8761
│   ├── 📦 api-gateway/            # Spring Cloud Gateway — JWT + Routing  :8080
│   ├── 📦 user-service/           # Authentication, Registration, Roles   :8081
│   ├── 📦 issue-service/          # Issue CRUD, Status, Categories        :8082
│   ├── 📦 notification-service/   # In-app + Email Notifications          :8083
│   └── 📦 admin-service/          # Dashboard Stats, Audit Logs           :8084
│
├── 📂 smart-city-frontend/
│   └── 📂 src/app/
│       ├── 📂 core/               # Models, Services, Guards, Interceptors
│       ├── 📂 shared/             # Layout, Navbar, Sidebar, Badges
│       └── 📂 features/           # Auth, Dashboard, Issues, Notifications, Admin
│
└── 📂 docs/
    ├── 📂 database/               # SQL schema + demo seed data
    └── 📂 screenshots/            # UI screenshots (10 pages)
```

---

## 🛠️ Tech Stack

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Spring Boot | 3.2.0 | Microservice framework |
| Spring Cloud Gateway | 2023.0.0 | API Gateway + JWT filter |
| Netflix Eureka | 2023.0.0 | Service discovery & registry |
| Spring Security | 6.x | Authentication & authorization |
| Spring Data JPA | 3.2.0 | ORM & repository layer |
| jjwt | 0.11.5 | JWT token generation & validation |
| BCrypt | Built-in | Password hashing |
| MySQL Connector | 8.x | Database driver |
| Lombok | Latest | Boilerplate reduction |
| Java | 17 LTS | Language |

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| Angular | 18.0.0 | SPA framework (Standalone API) |
| TypeScript | 5.4 | Type-safe development |
| RxJS | 7.8 | Reactive programming |
| Chart.js | 4.4 | Dashboard doughnut chart |
| Angular Material | 18 | UI component foundation |
| Google Fonts | — | Syne + DM Sans typography |
| Material Icons | — | Icon system |

### Infrastructure
| Tool | Purpose |
|---|---|
| XAMPP | Local MySQL 8 server |
| Maven | Java dependency management |
| npm | Node dependency management |
| Eureka Dashboard | Service health monitoring |

---

## ⚡ Features

### 👤 Citizen
- ✅ Register & login with JWT authentication
- ✅ Report city issues with category, priority, location & coordinates
- ✅ Track status of personal issue reports in real time
- ✅ Receive in-app notifications on issue status changes
- ✅ View city-wide status bars on personal dashboard

### 🛡️ Moderator
- ✅ All citizen features
- ✅ Update issue status (Pending → In Review → In Progress → Resolved)
- ✅ Set issue priority (Low / Medium / High / Critical)
- ✅ Add admin notes visible to reporting citizen
- ✅ Access admin panel with city-wide operational metrics

### 👑 Admin
- ✅ All moderator features
- ✅ Delete issues
- ✅ View complete audit trail of all admin/moderator actions
- ✅ Dashboard with real-time KPI cards (users, issues, statuses)
- ✅ Issues by Status doughnut chart (Chart.js)
- ✅ Status breakdown table with percentage bars
- ✅ Manage user accounts (enable/disable, role assignment)

### 🏛️ Platform
- ✅ 6 independent microservices with Netflix Eureka discovery
- ✅ Centralized JWT auth at API Gateway — no duplicate auth logic
- ✅ Role-based routing with Angular guards
- ✅ Paginated, filterable issue table (status + category filters)
- ✅ 8 issue categories: Road Damage, Water Leak, Electricity, Waste, Safety, Parks, Noise, Other
- ✅ Full CORS configuration for all services
- ✅ Audit logging for all privileged actions

---

## 🚀 Getting Started

### Prerequisites

```bash
# Required
Java 17+         → https://adoptium.net
Node.js 18+      → https://nodejs.org
Maven 3.8+       → https://maven.apache.org
XAMPP            → https://www.apachefriends.org  (MySQL on port 3306)
Angular CLI      → npm install -g @angular/cli
```

### 1️⃣ Database Setup

Start **XAMPP** → Start **Apache** and **MySQL**

Open **phpMyAdmin** (`http://localhost/phpmyadmin`) → SQL tab → run:

```sql
-- Creates all 4 databases
source docs/database/schema/init.sql

-- Inserts 20 realistic issues, notifications, and audit logs
source docs/database/schema/demo_data.sql
```

### 2️⃣ Backend — Start Services in Order

> ⚠️ Wait for each service to fully start before launching the next.

```bash
# Terminal 1 — Service Discovery (start first, always)
cd smart-city-backend/eureka-server
mvn spring-boot:run
# ✅ Ready when: http://localhost:8761 loads

# Terminal 2 — API Gateway
cd smart-city-backend/api-gateway
mvn spring-boot:run
# ✅ Ready when: "Started ApiGatewayApplication"

# Terminal 3 — User Service (authentication)
cd smart-city-backend/user-service
mvn spring-boot:run
# ✅ Ready when: Seed accounts logged to console

# Terminal 4 — Issue Service
cd smart-city-backend/issue-service
mvn spring-boot:run

# Terminal 5 — Notification Service
cd smart-city-backend/notification-service
mvn spring-boot:run

# Terminal 6 — Admin Service
cd smart-city-backend/admin-service
mvn spring-boot:run
```

Verify all services are registered: **http://localhost:8761**

### 3️⃣ Frontend

```bash
cd smart-city-frontend
npm install
ng serve
```

Open **http://localhost:4200** 🎉

---

## 👥 Demo Accounts

| Role | Email | Password | Access |
|---|---|---|---|
| 👑 Admin | admin@smartcity.com | Admin@1234 | Full platform access |
| 🛡️ Moderator | moderator@smartcity.com | Mod@1234 | Issue management + admin panel |
| 👤 Citizen | citizen@smartcity.com | User@1234 | Report & track issues |

---

## 📡 API Reference

All requests route through the API Gateway: `http://localhost:8080`

### Authentication (Public)
```
POST   /api/auth/register          Register new citizen account
POST   /api/auth/login             Login → returns JWT token
```

### Issues (JWT Required)
```
GET    /api/issues                 List all issues (paginated, filterable)
POST   /api/issues                 Report a new city issue
GET    /api/issues/{id}            Get full issue details
GET    /api/issues/my-issues       Current user's issues
PUT    /api/issues/{id}            Update issue [MODERATOR/ADMIN]
DELETE /api/issues/{id}            Delete issue [ADMIN only]
GET    /api/issues/stats/status-counts   Status count map
```

### Notifications (JWT Required)
```
GET    /api/notifications/user/{userId}              All notifications
GET    /api/notifications/user/{userId}/unread       Unread only
GET    /api/notifications/user/{userId}/unread-count Unread count
PATCH  /api/notifications/{id}/read                 Mark as read
PATCH  /api/notifications/user/{userId}/read-all    Mark all read
```

### Admin (JWT + ADMIN/MODERATOR Role)
```
GET    /api/admin/dashboard        KPI stats (users, issues, counts)
GET    /api/admin/audit-logs       Paginated audit trail
```

### Users (JWT Required)
```
GET    /api/users/{id}             Get user profile
GET    /api/users/email/{email}    Get user by email
PUT    /api/users/{id}             Update profile
GET    /api/users                  List all users [ADMIN]
PATCH  /api/users/{id}/toggle-status Toggle active/disabled [ADMIN]
```

---

## 🔐 Security Model

```
Public endpoints:
  POST /api/auth/login
  POST /api/auth/register

JWT validation at gateway:
  All other routes require: Authorization: Bearer <token>

Role hierarchy:
  ROLE_USER       → Own issues, own notifications
  ROLE_MODERATOR  → + Update issues, admin panel read
  ROLE_ADMIN      → + Delete issues, user management, full audit log

Password security:
  BCrypt strength 10 — computationally expensive by design

Token:
  Algorithm: HS256
  Expiry:    24 hours
  Claims:    userId, role, email
```

---

## 🗄️ Database Schema Overview

| Database | Tables | Description |
|---|---|---|
| `users_db` | `users` | Accounts, roles, credentials |
| `issues_db` | `issues` | Reports, status, categories |
| `notif_db` | `notifications` | In-app notification records |
| `admin_db` | `audit_logs` | Admin action trail |

---

## 🎨 Design System

| Token | Value |
|---|---|
| Primary background | `#050d1a` (Navy 950) |
| Card background | `rgba(15,32,64,0.6)` (Glassmorphism) |
| Accent | `#00d4ff` (Cyan) |
| Success | `#10b981` |
| Warning | `#f59e0b` |
| Danger | `#ef4444` |
| Display font | **Syne** (700, 800) |
| Body font | **DM Sans** (300–600) |

---

## 📊 Demo Data Summary

The seed dataset (`demo_data.sql`) includes:

- **20 realistic city issues** across all 8 categories and 4 Tunisian cities
- **6 resolved** issues with admin notes and resolution timestamps
- **4 in-progress** issues with assigned moderator
- **3 under review**, **6 pending**, **1 rejected**
- **22 notifications** distributed across all 4 users
- **21 audit log entries** covering status updates, rejections, and role changes

---

## 👩‍💻 Author

<div align="center">

**Chaima Mogaadi**

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://linkedin.com/in/chaima-mogaadi)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/chaimamogaadi)
[![Email](https://img.shields.io/badge/Email-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:chaima.mogaaadi@gmail.com)

</div>

---

<div align="center">
  <sub>Built with ❤️ using Spring Boot and Angular 18</sub>
  <br/><br/>
  <img src="https://img.shields.io/badge/Made_in-Tunisia_🇹🇳-E70013?style=flat-square" />
</div>
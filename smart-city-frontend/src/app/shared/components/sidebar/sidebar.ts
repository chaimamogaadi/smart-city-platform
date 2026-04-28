import {
  Component, Input, OnInit, OnDestroy, inject
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { AuthService } from 'src/app/core/services/auth';
import { NotificationService } from 'src/app/core/services/notification';

interface NavItem {
  label:          string;
  route:          string;
  icon:           string;
  adminOnly?:     boolean;   // ROLE_ADMIN only
  privilegedOnly?: boolean;  // ROLE_ADMIN or ROLE_MODERATOR
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <aside class="sidebar" [class.collapsed]="collapsed">

      <!-- Logo -->
      <div class="sidebar-logo">
        <div class="logo-icon">
          <span class="material-icons">location_city</span>
        </div>
        <span class="logo-text" *ngIf="!collapsed">SmartCity</span>
      </div>

      <!-- Nav Links -->
      <nav class="sidebar-nav">
        <ng-container *ngFor="let item of navItems">
          <!-- Show item only if user has required role -->
            <a
            *ngIf="canSee(item)"
            [routerLink]="item.route"
            routerLinkActive="active"
            class="nav-item"
            [title]="collapsed ? item.label : ''"
          >
            <span class="material-icons">{{ item.icon }}</span>
            <span class="nav-label" *ngIf="!collapsed">{{ item.label }}</span>

            <!-- Unread badge on notifications -->
            <ng-container *ngIf="item.route === '/notifications'">
              <span class="nav-badge" *ngIf="unreadCount > 0">
                {{ unreadCount }}
              </span>
            </ng-container>
          </a>
        </ng-container>
      </nav>

      <!-- User info footer -->
      <div class="sidebar-footer" *ngIf="!collapsed">
        <div class="user-avatar">
          {{ initials }}
        </div>
        <div class="user-info">
          <div class="user-name">{{ currentUserName }}</div>
          <div class="user-role">{{ currentUserRole }}</div>
        </div>
      </div>

    </aside>
  `,
  styles: [`
    .sidebar {
      position: fixed; top: 0; left: 0;
      height: 100vh; width: 260px;
      background: rgba(10,22,40,0.95);
      border-right: 1px solid rgba(0,212,255,0.08);
      display: flex; flex-direction: column;
      padding: 20px 0; z-index: 100;
      transition: width 0.3s cubic-bezier(0.4,0,0.2,1);
      backdrop-filter: blur(20px);
      &.collapsed { width: 72px; }
    }

    .sidebar-logo {
      display: flex; align-items: center; gap: 12px;
      padding: 0 20px 24px;
      border-bottom: 1px solid rgba(255,255,255,0.06);
      margin-bottom: 16px;
    }

    .logo-icon {
      width: 36px; height: 36px;
      background: linear-gradient(135deg, var(--cyan-500), #0099cc);
      border-radius: 8px; flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
      .material-icons { color: var(--navy-950); font-size: 20px; }
    }

    .logo-text {
      font-family: var(--font-display); font-weight: 800;
      font-size: 18px; color: #fff;
      white-space: nowrap; letter-spacing: -0.02em;
    }

    .sidebar-nav {
      flex: 1; padding: 0 12px;
      display: flex; flex-direction: column; gap: 4px;
    }

    .nav-item {
      display: flex; align-items: center; gap: 12px;
      padding: 11px 12px; border-radius: var(--radius-sm);
      color: var(--slate-400); text-decoration: none;
      font-size: 14px; font-weight: 500;
      transition: all var(--transition);
      position: relative; white-space: nowrap;

      .material-icons { font-size: 20px; flex-shrink: 0; }

      &:hover {
        background: rgba(0,212,255,0.06);
        color: var(--slate-200);
      }

      &.active {
        background: rgba(0,212,255,0.1);
        color: var(--cyan-500);
        border-right: 2px solid var(--cyan-500);
        .material-icons { color: var(--cyan-500); }
      }
    }

    .nav-label { flex: 1; }

    .nav-badge {
      margin-left: auto;
      background: var(--cyan-500); color: var(--navy-950);
      font-size: 10px; font-weight: 700;
      padding: 2px 7px; border-radius: 10px;
      min-width: 20px; text-align: center;
    }

    .sidebar-footer {
      display: flex; align-items: center; gap: 10px;
      padding: 16px 20px;
      border-top: 1px solid rgba(255,255,255,0.06);
      margin-top: auto;
    }

    .user-avatar {
      width: 36px; height: 36px; border-radius: 50%;
      background: linear-gradient(135deg, var(--cyan-500), var(--navy-600));
      display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 14px; color: var(--navy-950);
      flex-shrink: 0; text-transform: uppercase;
    }

    .user-name {
      font-size: 13px; font-weight: 600; color: var(--slate-200);
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      max-width: 140px;
    }

    .user-role {
      font-size: 11px; color: var(--cyan-500);
      text-transform: uppercase; letter-spacing: 0.06em;
    }
  `],
})
export class SidebarComponent implements OnInit, OnDestroy {

  @Input() collapsed = false;

  private authService  = inject(AuthService);
  private notifService = inject(NotificationService);
  private sub!: Subscription;

  // ── Reactive role state ─────────────────────────────────────────
  private userRole     = '';
  currentUserName      = '';
  currentUserRole      = '';
  initials             = '';
  unreadCount          = 0;

  // ── Navigation items ────────────────────────────────────────────
  readonly navItems: NavItem[] = [
    {
      label: 'Dashboard',
      route: '/dashboard',
      icon:  'dashboard',
    },
    {
      label: 'Issues',
      route: '/issues',
      icon:  'report_problem',
    },
    {
      label: 'Notifications',
      route: '/notifications',
      icon:  'notifications',
    },
    {
      label:          'Admin Panel',
      route:          '/admin',
      icon:           'admin_panel_settings',
      privilegedOnly: true,   // ROLE_ADMIN + ROLE_MODERATOR only
    },
  ];

  // ── Role check ──────────────────────────────────────────────────
  canSee(item: NavItem): boolean {
    // Items with no restriction — always visible
    if (!item.adminOnly && !item.privilegedOnly) return true;

    // adminOnly — ROLE_ADMIN only
    if (item.adminOnly) {
      return this.userRole === 'ROLE_ADMIN';
    }

    // privilegedOnly — ROLE_ADMIN or ROLE_MODERATOR only
    if (item.privilegedOnly) {
      return this.userRole === 'ROLE_ADMIN' ||
             this.userRole === 'ROLE_MODERATOR';
    }

    return false;
  }

  ngOnInit(): void {
    // Subscribe to auth state — updates instantly on login/logout
    this.sub = this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.userRole        = user.role ?? '';
        this.currentUserName = user.fullName ?? user.email ?? '';
        this.currentUserRole = this.formatRole(user.role ?? '');
        this.initials        = (user.fullName ?? user.email ?? 'U')
                                 .charAt(0).toUpperCase();

        // Load unread notification count
        if (user.userId) {
          this.notifService.getUnreadCount(user.userId).subscribe(
            res => this.unreadCount = res?.count ?? 0
          );
        }
      } else {
        this.userRole        = '';
        this.currentUserName = '';
        this.currentUserRole = '';
        this.initials        = '';
        this.unreadCount     = 0;
      }
    });

    // Also subscribe to live unread count updates
    this.notifService.unreadCount$.subscribe(
      count => this.unreadCount = count
    );
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  private formatRole(role: string): string {
    return role.replace('ROLE_', '').toLowerCase();
  }
}
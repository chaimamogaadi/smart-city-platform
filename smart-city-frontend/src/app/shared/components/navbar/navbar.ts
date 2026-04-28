import { Component, EventEmitter, Output, inject, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import { AuthService } from 'src/app/core/services/auth';
import { NotificationService } from 'src/app/core/services/notification';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, AsyncPipe],
  template: `
    <header class="navbar">
      <div class="navbar-left">
        <button class="icon-btn" (click)="toggleSidebar.emit()" title="Toggle sidebar">
          <span class="material-icons">menu</span>
        </button>
      </div>

      <div class="navbar-right">
        <!-- Notifications -->
        <a routerLink="/notifications" class="icon-btn notif-btn" title="Notifications">
          <span class="material-icons">notifications</span>
          <span class="notif-dot" *ngIf="(unreadCount$ | async) as count">
            {{ count }}
          </span>
        </a>

        <!-- User Menu trigger -->
        <div class="user-chip-wrap">
          <div class="user-chip" (click)="toggleMenu($event)">
            <div class="chip-avatar">
              {{ (auth.currentUser?.fullName || 'U')[0].toUpperCase() }}
            </div>
            <span class="chip-name">{{ auth.currentUser?.fullName }}</span>
            <span class="material-icons chevron" [class.open]="menuOpen">expand_more</span>
          </div>

          <!-- Dropdown — inside the same relative container -->
          <div class="dropdown-menu" *ngIf="menuOpen">
            <div class="dropdown-header">
              <div class="d-name">{{ auth.currentUser?.fullName }}</div>
              <div class="d-email">{{ auth.currentUser?.email }}</div>
              <div class="d-role">{{ formatRole(auth.currentUser?.role || '') }}</div>
            </div>
            <div class="dropdown-divider"></div>
            <button class="dropdown-item" type="button" (click)="logout()">
              <span class="material-icons">logout</span>
              Sign out
            </button>
          </div>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .navbar {
      height: 64px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 24px;
      background: rgba(10, 22, 40, 0.9);
      border-bottom: 1px solid rgba(0, 212, 255, 0.06);
      backdrop-filter: blur(12px);
      position: sticky;
      top: 0;
      z-index: 50;
    }

    .navbar-left,
    .navbar-right {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .icon-btn {
      width: 38px;
      height: 38px;
      border: none;
      background: transparent;
      color: var(--slate-400);
      border-radius: var(--radius-sm);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      transition: all var(--transition);
      text-decoration: none;

      .material-icons { font-size: 22px; }

      &:hover {
        background: rgba(255, 255, 255, 0.06);
        color: var(--slate-200);
      }
    }

    .notif-dot {
      position: absolute;
      top: 4px;
      right: 4px;
      width: 18px;
      height: 18px;
      background: var(--danger);
      border-radius: 50%;
      font-size: 9px;
      font-weight: 700;
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid var(--navy-900);
    }

    /* Wrapper gives us the relative anchor for the dropdown */
    .user-chip-wrap {
      position: relative;
    }

    .user-chip {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 10px;
      border-radius: var(--radius-sm);
      cursor: pointer;
      transition: all var(--transition);
      user-select: none;

      &:hover {
        background: rgba(255, 255, 255, 0.06);
      }
    }

    .chip-avatar {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--cyan-500), #0099cc);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 700;
      color: var(--navy-950);
      flex-shrink: 0;
    }

    .chip-name {
      font-size: 13px;
      font-weight: 500;
      color: var(--slate-200);
      max-width: 120px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;

      @media (max-width: 600px) { display: none; }
    }

    .chevron {
      font-size: 16px;
      color: var(--slate-500);
      transition: transform var(--transition);

      &.open { transform: rotate(180deg); }
    }

    /* Dropdown anchored to the wrap, no backdrop needed */
    .dropdown-menu {
      position: absolute;
      top: calc(100% + 8px);
      right: 0;
      min-width: 220px;
      background: var(--navy-800);
      border: 1px solid rgba(0, 212, 255, 0.15);
      border-radius: var(--radius-md);
      box-shadow: 0 16px 48px rgba(0, 0, 0, 0.6),
                  0 4px 12px rgba(0, 0, 0, 0.4);
      z-index: 1000;
      overflow: hidden;
      animation: fadeInUp 0.15s ease;
    }

    .dropdown-header {
      padding: 14px 16px;
    }

    .d-name {
      font-size: 14px;
      font-weight: 600;
      color: var(--slate-200);
      margin-bottom: 2px;
    }

    .d-email {
      font-size: 12px;
      color: var(--slate-400);
    }

    .d-role {
      font-size: 11px;
      color: var(--cyan-500);
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-top: 4px;
    }

    .dropdown-divider {
      height: 1px;
      background: rgba(255, 255, 255, 0.06);
    }

    .dropdown-item {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      padding: 12px 16px;
      background: none;
      border: none;
      color: var(--slate-200);
      font-size: 14px;
      font-family: var(--font-body);
      font-weight: 500;
      cursor: pointer;
      transition: all var(--transition);
      text-align: left;

      .material-icons {
        font-size: 18px;
        color: var(--slate-400);
        transition: color var(--transition);
      }

      &:hover {
        background: rgba(239, 68, 68, 0.1);
        color: var(--danger);

        .material-icons { color: var(--danger); }
      }
    }
  `],
})
export class NavbarComponent {
  @Output() toggleSidebar = new EventEmitter<void>();

  auth         = inject(AuthService);
  router       = inject(Router);
  unreadCount$ = inject(NotificationService).unreadCount$;
  menuOpen     = false;

  // Close on any click outside the wrap
  @HostListener('document:click', ['$event'])
  onDocClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.user-chip-wrap')) {
      this.menuOpen = false;
    }
  }

  toggleMenu(event: MouseEvent): void {
    event.stopPropagation();   // don't let this bubble to the doc listener
    this.menuOpen = !this.menuOpen;
  }

  logout(): void {
    this.menuOpen = false;
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  formatRole(role: string): string {
    return role.replace('ROLE_', '').toLowerCase();
  }
}
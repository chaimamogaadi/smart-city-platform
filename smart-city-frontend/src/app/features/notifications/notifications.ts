import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationResponse } from '../../core/models/notification.model';
import { AuthService } from 'src/app/core/services/auth';
import { NotificationService } from 'src/app/core/services/notification';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-container animate-fade-in">
      <div class="page-header">
        <div style="display:flex;align-items:center;justify-content:space-between">
          <div>
            <h1>Notifications</h1>
            <p>{{ unreadCount }} unread notification{{ unreadCount !== 1 ? 's' : '' }}</p>
          </div>
          <button class="btn-ghost" *ngIf="unreadCount > 0" (click)="markAllRead()">
            <span class="material-icons">done_all</span> Mark all read
          </button>
        </div>
      </div>

      <div class="loading-spinner" *ngIf="loading"><div class="spinner"></div></div>

      <div class="glass-card" *ngIf="!loading && notifications.length === 0" style="padding:60px">
        <div class="empty-state">
          <span class="material-icons">notifications_none</span>
          <h3>All caught up!</h3>
          <p>You have no notifications yet. We'll notify you when your issues are updated.</p>
        </div>
      </div>

      <div class="notif-list glass-card" *ngIf="!loading && notifications.length > 0">
        <div
          class="notif-item"
          *ngFor="let n of notifications"
          [class.unread]="!n.read"
          (click)="markRead(n)"
        >
          <div class="notif-icon" [class]="'type-' + n.type.toLowerCase()">
            <span class="material-icons">{{ typeIcon(n.type) }}</span>
          </div>
          <div class="notif-body">
            <div class="notif-title">{{ n.title }}</div>
            <div class="notif-msg">{{ n.message }}</div>
            <div class="notif-time">{{ n.createdAt | date:'MMM d, y · h:mm a' }}</div>
          </div>
          <div class="notif-dot" *ngIf="!n.read"></div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .notif-list { overflow: hidden; }

    .notif-item {
      display: flex;
      align-items: flex-start;
      gap: 14px;
      padding: 18px 24px;
      border-bottom: 1px solid rgba(255,255,255,0.04);
      cursor: pointer;
      transition: background var(--transition);
      position: relative;

      &:last-child { border-bottom: none; }
      &:hover { background: rgba(0,212,255,0.04); }
      &.unread { background: rgba(0,212,255,0.03); }
    }

    .notif-icon {
      width: 42px; height: 42px;
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
      background: rgba(0,212,255,0.1);
      color: var(--cyan-500);
      .material-icons { font-size: 20px; }

      &.type-issue_status_change { background: rgba(0,212,255,0.1);  color: var(--cyan-500); }
      &.type-system_alert        { background: rgba(239,68,68,0.1);  color: var(--danger); }
      &.type-announcement        { background: rgba(99,102,241,0.1); color: #6366f1; }
      &.type-issue_created       { background: rgba(16,185,129,0.1); color: var(--success); }
    }

    .notif-body { flex: 1; min-width: 0; }

    .notif-title {
      font-size: 14px; font-weight: 600; color: var(--slate-200);
      margin-bottom: 4px;
    }

    .notif-msg {
      font-size: 13px; color: var(--slate-400); line-height: 1.5;
    }

    .notif-time {
      font-size: 11px; color: var(--slate-500);
      margin-top: 6px;
    }

    .notif-dot {
      width: 8px; height: 8px;
      background: var(--cyan-500);
      border-radius: 50%;
      flex-shrink: 0;
      margin-top: 6px;
      animation: pulse-glow 2s infinite;
    }
  `]
})
export class NotificationsComponent implements OnInit {
  private notifService = inject(NotificationService);
  private auth         = inject(AuthService);

  notifications: NotificationResponse[] = [];
  loading = true;

  get unreadCount(): number {
    return this.notifications.filter(n => !n.read).length;
  }

  ngOnInit(): void {
  const userId = this.auth.currentUser?.userId;
  if (!userId) {
    this.loading = false;
    return;
  }

  // Timeout guard — never spin more than 8 seconds
  const timeout = setTimeout(() => {
    this.loading = false;
  }, 8000);

  this.notifService.getUserNotifications(userId).subscribe({
    next: (ns) => {
      clearTimeout(timeout);
      this.notifications = ns;
      this.loading = false;
    },
    error: () => {
      clearTimeout(timeout);
      this.loading = false;
    },
  });
}

  markRead(n: NotificationResponse): void {
    if (n.read) return;
    this.notifService.markAsRead(n.id).subscribe(() => (n.read = true));
  }

  markAllRead(): void {
    const userId = this.auth.currentUser?.userId;
    if (!userId) return;
    this.notifService.markAllAsRead(userId).subscribe(() => {
      this.notifications.forEach(n => (n.read = true));
    });
  }

  typeIcon(type: string): string {
    const map: Record<string, string> = {
      ISSUE_STATUS_CHANGE: 'update',
      ISSUE_CREATED:       'add_circle',
      ISSUE_ASSIGNED:      'assignment_ind',
      SYSTEM_ALERT:        'warning',
      ANNOUNCEMENT:        'campaign',
    };
    return map[type] || 'notifications';
  }
}
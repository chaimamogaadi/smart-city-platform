import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { IssueResponse } from '../../core/models/issue.model';
import { DashboardStatsResponse } from '../../core/models/notification.model';
import { AdminService } from 'src/app/core/services/admin';
import { AuthService } from 'src/app/core/services/auth';
import { IssueService } from 'src/app/core/services/issue';
import { StatusBadgeComponent } from 'src/app/shared/components/status-badge/status-badge';


@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadgeComponent],
  template: `
    <div class="page-container animate-fade-in">

      <!-- Header -->
      <div class="page-header">
        <h1>Good {{ greeting }}, {{ firstName }} 👋</h1>
        <p>Here's what's happening in your city today.</p>
      </div>

      <!-- Admin Stats -->
      <div class="stats-grid" *ngIf="auth.isAdmin && stats">
        <div class="stat-card glass-card" *ngFor="let s of adminStatCards">
          <div class="stat-icon" [style.background]="s.color + '1a'"
               [style.color]="s.color">
            <span class="material-icons">{{ s.icon }}</span>
          </div>
          <div class="stat-body">
            <div class="stat-value">{{ s.value }}</div>
            <div class="stat-label">{{ s.label }}</div>
          </div>
          <div class="stat-trend" [style.color]="s.color">{{ s.sub }}</div>
        </div>
      </div>

      <!-- User quick stats -->
      <div class="stats-grid" *ngIf="!auth.isAdmin">
        <div class="stat-card glass-card" *ngFor="let s of userStatCards">
          <div class="stat-icon" [style.background]="s.color + '1a'"
               [style.color]="s.color">
            <span class="material-icons">{{ s.icon }}</span>
          </div>
          <div class="stat-body">
            <div class="stat-value">{{ s.value }}</div>
            <div class="stat-label">{{ s.label }}</div>
          </div>
        </div>
      </div>

      <!-- Two-column layout -->
      <div class="dash-grid">
        <!-- Recent Issues -->
        <div class="glass-card dash-section">
          <div class="section-head">
            <h3>Recent Issues</h3>
            <a routerLink="/issues" class="btn-ghost" style="font-size:12px; padding:6px 14px">
              View all
            </a>
          </div>

          <div class="loading-spinner" *ngIf="loadingIssues">
            <div class="spinner"></div>
          </div>

          <div *ngIf="!loadingIssues && recentIssues.length === 0" class="empty-state">
            <span class="material-icons">report_problem</span>
            <h3>No issues yet</h3>
            <p>Be the first to report a city problem</p>
            <a routerLink="/issues/new" class="btn-primary" style="margin-top:8px">
              Report Issue
            </a>
          </div>

          <div class="issue-list" *ngIf="!loadingIssues && recentIssues.length > 0">
            <a
              class="issue-row"
              *ngFor="let issue of recentIssues"
              [routerLink]="['/issues', issue.id]"
            >
              <div class="issue-icon" [class]="'cat-' + issue.category.toLowerCase()">
                <span class="material-icons">{{ categoryIcon(issue.category) }}</span>
              </div>
              <div class="issue-info">
                <div class="issue-title">{{ issue.title }}</div>
                <div class="issue-meta">{{ issue.location }} · {{ issue.createdAt | date:'MMM d' }}</div>
              </div>
              <app-status-badge [status]="issue.status" />
            </a>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="dash-side">
          <div class="glass-card dash-section">
            <h3 style="margin-bottom:16px">Quick Actions</h3>
            <div class="quick-actions">
              <a routerLink="/issues/new" class="qa-btn">
                <span class="material-icons">add_circle_outline</span>
                <span>Report new issue</span>
              </a>
              <a routerLink="/issues" class="qa-btn">
                <span class="material-icons">list_alt</span>
                <span>Browse all issues</span>
              </a>
              <a routerLink="/notifications" class="qa-btn">
                <span class="material-icons">notifications_active</span>
                <span>View notifications</span>
              </a>
              <a *ngIf="auth.isAdmin" routerLink="/admin" class="qa-btn qa-admin">
                <span class="material-icons">admin_panel_settings</span>
                <span>Admin dashboard</span>
              </a>
            </div>
          </div>

          <!-- Status legend -->
          <div class="glass-card dash-section" *ngIf="statusCounts">
            <h3 style="margin-bottom:16px">City Status</h3>
            <div class="status-bars">
              <div class="status-bar" *ngFor="let s of statusBarItems">
                <div class="sb-head">
                  <span class="sb-label">{{ s.label }}</span>
                  <span class="sb-value">{{ s.value }}</span>
                </div>
                <div class="sb-track">
                  <div class="sb-fill"
                    [style.width]="(s.value / totalIssues * 100) + '%'"
                    [style.background]="s.color">
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
      margin-bottom: 28px;
    }

    .stat-card {
      padding: 20px 22px;
      display: flex;
      align-items: center;
      gap: 16px;
      animation: fadeInUp 0.4s ease both;

      @for $i from 1 through 5 {
        &:nth-child(#{$i}) { animation-delay: #{($i - 1) * 0.06}s; }
      }
    }

    .stat-icon {
      width: 48px; height: 48px;
      border-radius: var(--radius-sm);
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
      .material-icons { font-size: 24px; }
    }

    .stat-body { flex: 1; }

    .stat-value {
      font-family: var(--font-display);
      font-size: 28px;
      font-weight: 700;
      color: #fff;
      line-height: 1;
    }

    .stat-label {
      font-size: 12px;
      color: var(--slate-400);
      margin-top: 4px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }

    .stat-trend { font-size: 11px; font-weight: 600; }

    .dash-grid {
      display: grid;
      grid-template-columns: 1fr 360px;
      gap: 20px;
      align-items: start;

      @media (max-width: 1100px) {
        grid-template-columns: 1fr;
      }
    }

    .dash-side { display: flex; flex-direction: column; gap: 20px; }

    .dash-section { padding: 24px; }

    .section-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;
      h3 { font-size: 16px; font-weight: 600; }
    }

    .issue-list { display: flex; flex-direction: column; gap: 4px; }

    .issue-row {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px;
      border-radius: var(--radius-sm);
      cursor: pointer;
      transition: background var(--transition);
      text-decoration: none;
      color: inherit;

      &:hover { background: rgba(0,212,255,0.05); }
    }

    .issue-icon {
      width: 36px; height: 36px;
      border-radius: 8px;
      display: flex; align-items: center; justify-content: center;
      background: rgba(0,212,255,0.1);
      color: var(--cyan-500);
      flex-shrink: 0;
      .material-icons { font-size: 18px; }
    }

    .issue-info { flex: 1; min-width: 0; }

    .issue-title {
      font-size: 14px;
      font-weight: 500;
      color: var(--slate-200);
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }

    .issue-meta {
      font-size: 12px;
      color: var(--slate-500);
      margin-top: 2px;
    }

    .quick-actions { display: flex; flex-direction: column; gap: 8px; }

    .qa-btn {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 14px;
      border-radius: var(--radius-sm);
      background: rgba(255,255,255,0.04);
      border: 1px solid rgba(255,255,255,0.07);
      color: var(--slate-200);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: all var(--transition);
      text-decoration: none;

      .material-icons { font-size: 20px; color: var(--slate-400); }

      &:hover {
        background: rgba(0,212,255,0.08);
        border-color: rgba(0,212,255,0.2);
        color: var(--cyan-400);
        .material-icons { color: var(--cyan-500); }
      }

      &.qa-admin {
        background: rgba(99,102,241,0.08);
        border-color: rgba(99,102,241,0.2);
        .material-icons { color: #6366f1; }
      }
    }

    .status-bars { display: flex; flex-direction: column; gap: 14px; }

    .sb-head {
      display: flex;
      justify-content: space-between;
      margin-bottom: 6px;
    }

    .sb-label { font-size: 12px; color: var(--slate-400); text-transform: uppercase; letter-spacing: 0.06em; }
    .sb-value { font-size: 12px; font-weight: 600; color: var(--slate-200); }

    .sb-track {
      height: 4px;
      background: rgba(255,255,255,0.06);
      border-radius: 2px;
      overflow: hidden;
    }

    .sb-fill {
      height: 100%;
      border-radius: 2px;
      transition: width 0.8s cubic-bezier(0.4, 0, 0.2, 1);
    }
  `]
})
export class DashboardComponent implements OnInit {
  auth         = inject(AuthService);
  issueService = inject(IssueService);
  adminService = inject(AdminService);

  recentIssues: IssueResponse[] = [];
  stats: DashboardStatsResponse | null = null;
  statusCounts: Record<string, number> | null = null;
  loadingIssues = true;

  get greeting(): string {
    const h = new Date().getHours();
    if (h < 12) return 'morning';
    if (h < 18) return 'afternoon';
    return 'evening';
  }

  get totalIssues(): number {
    return this.statusCounts
      ? Object.values(this.statusCounts).reduce((a, b) => a + b, 0)
      : 1;
  }

  get adminStatCards() {
    if (!this.stats) return [];
    return [
      { label: 'Total Users',     value: this.stats.totalUsers,     icon: 'people',         color: '#6366f1', sub: 'registered' },
      { label: 'Total Issues',    value: this.stats.totalIssues,    icon: 'report_problem', color: '#f59e0b', sub: 'reported' },
      { label: 'Pending',         value: this.stats.pendingIssues,  icon: 'pending',        color: '#ef4444', sub: 'need review' },
      { label: 'In Progress',     value: this.stats.inProgressIssues, icon: 'autorenew',   color: '#00d4ff', sub: 'active' },
      { label: 'Resolved',        value: this.stats.resolvedIssues, icon: 'check_circle',   color: '#10b981', sub: 'completed' },
    ];
  }

  get userStatCards() {
    const total    = this.recentIssues.length;
    const resolved = this.recentIssues.filter(i => i.status === 'RESOLVED').length;
    const pending  = this.recentIssues.filter(i => i.status === 'PENDING').length;
    return [
      { label: 'My Reports',  value: total,    icon: 'report_problem', color: '#6366f1' },
      { label: 'Resolved',    value: resolved, icon: 'check_circle',   color: '#10b981' },
      { label: 'Pending',     value: pending,  icon: 'pending',        color: '#f59e0b' },
    ];
  }

  get statusBarItems() {
    if (!this.statusCounts) return [];
    return [
      { label: 'Pending',     value: this.statusCounts['PENDING'] || 0,     color: '#f59e0b' },
      { label: 'In Progress', value: this.statusCounts['IN_PROGRESS'] || 0, color: '#00d4ff' },
      { label: 'Resolved',    value: this.statusCounts['RESOLVED'] || 0,    color: '#10b981' },
      { label: 'Rejected',    value: this.statusCounts['REJECTED'] || 0,    color: '#ef4444' },
    ];
  }
  get firstName(): string {
  return this.auth.currentUser?.fullName?.split(' ')[0] ?? 'there';
}
  ngOnInit(): void {
    if (this.auth.isAdmin) {
      this.adminService.getDashboardStats().subscribe({
        next: (s) => (this.stats = s),
        error: () => {}
      });
      this.issueService.getAllIssues(0, 8).subscribe({
        next: (p) => { this.recentIssues = p.content; this.loadingIssues = false; },
        error: () => { this.loadingIssues = false; }
      });
    } else {
      this.issueService.getMyIssues(0, 8).subscribe({
        next: (p) => { this.recentIssues = p.content; this.loadingIssues = false; },
        error: () => { this.loadingIssues = false; }
      });
    }

    this.issueService.getStatusCounts().subscribe({
      next: (c) => (this.statusCounts = c),
      error: () => {}
    });
  }

  categoryIcon(cat: string): string {
    const map: Record<string, string> = {
      ROAD_DAMAGE: 'construction', WATER_LEAK: 'water_drop', ELECTRICITY: 'bolt',
      WASTE_MANAGEMENT: 'delete', PUBLIC_SAFETY: 'local_police',
      PARKS_AND_GREEN: 'park', NOISE_COMPLAINT: 'volume_up', OTHER: 'help_outline'
    };
    return map[cat] || 'help_outline';
  }
}
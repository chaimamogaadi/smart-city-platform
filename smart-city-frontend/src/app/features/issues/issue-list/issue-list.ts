import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  IssueCategory, IssueResponse, IssueStatus, PageResponse,
} from '../../../core/models/issue.model';
import { AuthService } from 'src/app/core/services/auth';
import { IssueService } from 'src/app/core/services/issue';
import { StatusBadgeComponent } from 'src/app/shared/components/status-badge/status-badge';

@Component({
  selector: 'app-issue-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, StatusBadgeComponent],
  template: `
    <div class="page-container animate-fade-in">
      <div class="page-header">
        <div style="display:flex;align-items:flex-start;justify-content:space-between">
          <div>
            <h1>{{ auth.isAdmin ? 'All City Issues' : 'My Reported Issues' }}</h1>
            <p>{{ page?.totalElements || 0 }} total issues found</p>
          </div>
          <a routerLink="/issues/new" class="btn-primary">
            <span class="material-icons">add</span> Report Issue
          </a>
        </div>
      </div>

      <!-- Filters -->
      <div class="filters-bar glass-card">
        <!-- View toggle (admin only) -->
        <div class="view-toggle" *ngIf="auth.isAdmin">
          <button [class.active]="viewAll" (click)="viewAll = true; load()">All Issues</button>
          <button [class.active]="!viewAll" (click)="viewAll = false; load()">My Issues</button>
        </div>

        <!-- Status Filter -->
        <div class="filter-chips">
          <button
            *ngFor="let s of statusOptions"
            class="chip"
            [class.active]="selectedStatus === s.value"
            (click)="filterStatus(s.value)"
          >{{ s.label }}</button>
        </div>

        <!-- Category select -->
        <select class="form-control filter-select" [(ngModel)]="selectedCategory" (change)="load()">
          <option [ngValue]="null">All Categories</option>
          <option *ngFor="let c of categoryOptions" [value]="c.value">{{ c.label }}</option>
        </select>
      </div>

      <!-- Loading -->
      <div class="loading-spinner" *ngIf="loading">
        <div class="spinner"></div>
      </div>

      <!-- Empty state -->
      <div class="glass-card" *ngIf="!loading && issues.length === 0"
           style="padding:60px">
        <div class="empty-state">
          <span class="material-icons">search_off</span>
          <h3>No issues found</h3>
          <p>Try adjusting your filters or report a new issue</p>
        </div>
      </div>

      <!-- Table -->
      <div class="glass-card" *ngIf="!loading && issues.length > 0">
        <table class="data-table">
          <thead>
            <tr>
              <th>#ID</th>
              <th>Title</th>
              <th>Category</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Location</th>
              <th>Reported</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let issue of issues">
              <td style="color:var(--slate-500);font-size:12px">#{{ issue.id }}</td>
              <td>
                <div style="font-weight:500;max-width:280px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
                  {{ issue.title }}
                </div>
                <div style="font-size:11px;color:var(--slate-500);margin-top:2px">
                  by {{ issue.reportedByEmail }}
                </div>
              </td>
              <td>
                <span class="cat-chip">{{ formatCategory(issue.category) }}</span>
              </td>
              <td><app-status-badge [status]="issue.priority" type="priority" /></td>
              <td><app-status-badge [status]="issue.status" /></td>
              <td style="font-size:13px;color:var(--slate-400);max-width:160px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
                {{ issue.location }}
              </td>
              <td style="font-size:12px;color:var(--slate-500);white-space:nowrap">
                {{ issue.createdAt | date:'MMM d, y' }}
              </td>
              <td>
                <a [routerLink]="['/issues', issue.id]" class="btn-ghost"
                   style="font-size:12px;padding:5px 12px">
                  View
                </a>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Pagination -->
        <div class="pagination" *ngIf="page && page.totalPages > 1">
          <button [disabled]="page.first" (click)="changePage(currentPage - 1)">
            <span class="material-icons" style="font-size:16px">chevron_left</span>
          </button>
          <button
            *ngFor="let p of pageNumbers"
            [class.active]="p === currentPage"
            (click)="changePage(p)"
          >{{ p + 1 }}</button>
          <button [disabled]="page.last" (click)="changePage(currentPage + 1)">
            <span class="material-icons" style="font-size:16px">chevron_right</span>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .filters-bar {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 14px 20px;
      margin-bottom: 20px;
      flex-wrap: wrap;
    }

    .view-toggle {
      display: flex;
      background: rgba(255,255,255,0.04);
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: var(--radius-sm);
      overflow: hidden;
      flex-shrink: 0;

      button {
        padding: 6px 14px;
        background: none;
        border: none;
        color: var(--slate-400);
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
        transition: all var(--transition);

        &.active {
          background: var(--cyan-500);
          color: var(--navy-950);
          font-weight: 600;
        }
      }
    }

    .filter-chips {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }

    .chip {
      padding: 5px 12px;
      background: rgba(255,255,255,0.04);
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 20px;
      color: var(--slate-400);
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      transition: all var(--transition);
      white-space: nowrap;

      &:hover { border-color: rgba(0,212,255,0.3); color: var(--slate-200); }
      &.active {
        background: rgba(0,212,255,0.12);
        border-color: var(--cyan-500);
        color: var(--cyan-400);
        font-weight: 600;
      }
    }

    .filter-select {
      width: auto;
      min-width: 160px;
      padding: 6px 10px;
      font-size: 13px;
    }

    .cat-chip {
      font-size: 11px;
      padding: 2px 8px;
      background: rgba(99,102,241,0.1);
      color: #6366f1;
      border-radius: 4px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      font-weight: 600;
      white-space: nowrap;
    }
  `]
})
export class IssueListComponent implements OnInit {
  private issueService = inject(IssueService);
  auth = inject(AuthService);

  issues: IssueResponse[] = [];
  page: PageResponse<IssueResponse> | null = null;
  loading    = true;
  currentPage = 0;
  viewAll    = true;
  selectedStatus: IssueStatus | null   = null;
  selectedCategory: IssueCategory | null = null;

  statusOptions: { label: string; value: IssueStatus | null }[] = [
    { label: 'All',        value: null },
    { label: 'Pending',    value: 'PENDING' },
    { label: 'In Review',  value: 'UNDER_REVIEW' },
    { label: 'In Progress',value: 'IN_PROGRESS' },
    { label: 'Resolved',   value: 'RESOLVED' },
    { label: 'Rejected',   value: 'REJECTED' },
  ];

  categoryOptions = [
    { label: 'Road Damage',     value: 'ROAD_DAMAGE' },
    { label: 'Water Leak',      value: 'WATER_LEAK' },
    { label: 'Electricity',     value: 'ELECTRICITY' },
    { label: 'Waste',           value: 'WASTE_MANAGEMENT' },
    { label: 'Public Safety',   value: 'PUBLIC_SAFETY' },
    { label: 'Parks & Green',   value: 'PARKS_AND_GREEN' },
    { label: 'Noise',           value: 'NOISE_COMPLAINT' },
    { label: 'Other',           value: 'OTHER' },
  ];

  get pageNumbers(): number[] {
    if (!this.page) return [];
    const total = this.page.totalPages;
    const curr  = this.currentPage;
    const start = Math.max(0, curr - 2);
    const end   = Math.min(total, start + 5);
    return Array.from({ length: end - start }, (_, i) => start + i);
  }

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    const obs = (!this.auth.isAdmin || !this.viewAll)
      ? this.issueService.getMyIssues(this.currentPage)
      : this.issueService.getAllIssues(
          this.currentPage, 10,
          this.selectedStatus ?? undefined,
          this.selectedCategory ?? undefined
        );

    obs.subscribe({
      next: (p) => { this.page = p; this.issues = p.content; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  filterStatus(s: IssueStatus | null): void {
    this.selectedStatus = s;
    this.currentPage = 0;
    this.load();
  }

  changePage(p: number): void {
    this.currentPage = p;
    this.load();
  }

  formatCategory(cat: string): string {
    return cat.replace(/_/g, ' ').toLowerCase();
  }
}
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IssueResponse, IssueStatus, IssuePriority } from '../../../core/models/issue.model';
import { AuthService } from 'src/app/core/services/auth';
import { IssueService } from 'src/app/core/services/issue';
import { StatusBadgeComponent } from 'src/app/shared/components/status-badge/status-badge';


@Component({
  selector: 'app-issue-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, StatusBadgeComponent],
  template: `
    <div class="page-container animate-fade-in">
      <!-- Back -->
      <a routerLink="/issues" class="back-link">
        <span class="material-icons">arrow_back</span> Back to issues
      </a>

      <div class="loading-spinner" *ngIf="loading"><div class="spinner"></div></div>

      <div class="detail-layout" *ngIf="!loading && issue">
        <!-- Main info -->
        <div class="glass-card detail-main">
          <div class="detail-header">
            <div class="detail-header-badges">
              <app-status-badge [status]="issue.status" />
              <app-status-badge [status]="issue.priority" type="priority" />
              <span class="cat-chip">{{ issue.category.replace('_', ' ') }}</span>
            </div>
            <div class="detail-actions" *ngIf="auth.isAdmin">
              <button class="btn-danger" (click)="confirmDelete()">
                <span class="material-icons">delete</span> Delete
              </button>
            </div>
          </div>

          <h1 class="detail-title">{{ issue.title }}</h1>

          <div class="detail-meta">
            <span><span class="material-icons">person</span> {{ issue.reportedByEmail }}</span>
            <span><span class="material-icons">location_on</span> {{ issue.location }}</span>
            <span><span class="material-icons">schedule</span> {{ issue.createdAt | date:'MMM d, y, h:mm a' }}</span>
            <span *ngIf="issue.resolvedAt">
              <span class="material-icons">check_circle</span> Resolved {{ issue.resolvedAt | date:'MMM d, y' }}
            </span>
          </div>

          <div class="detail-divider"></div>

          <h3 class="section-label">Description</h3>
          <p class="detail-description">{{ issue.description }}</p>

          <div *ngIf="issue.adminNotes" class="admin-note-box">
            <div class="admin-note-head">
              <span class="material-icons">admin_panel_settings</span>
              Admin Note
            </div>
            <p>{{ issue.adminNotes }}</p>
          </div>

          <div *ngIf="issue.imageUrl" style="margin-top:20px">
            <h3 class="section-label">Attached Image</h3>
            <img [src]="issue.imageUrl" alt="Issue image" class="detail-image" />
          </div>
        </div>

        <!-- Sidebar -->
        <div class="detail-sidebar">
          <!-- Info card -->
          <div class="glass-card info-card">
            <h3 class="info-card-title">Issue Details</h3>
            <dl class="info-list">
              <div class="info-row">
                <dt>Issue ID</dt>
                <dd>#{{ issue.id }}</dd>
              </div>
              <div class="info-row">
                <dt>Status</dt>
                <dd><app-status-badge [status]="issue.status" /></dd>
              </div>
              <div class="info-row">
                <dt>Priority</dt>
                <dd><app-status-badge [status]="issue.priority" type="priority" /></dd>
              </div>
              <div class="info-row">
                <dt>Category</dt>
                <dd>{{ issue.category.replace('_', ' ') }}</dd>
              </div>
              <div class="info-row" *ngIf="issue.latitude && issue.longitude">
                <dt>Coordinates</dt>
                <dd>{{ issue.latitude?.toFixed(4) }}, {{ issue.longitude?.toFixed(4) }}</dd>
              </div>
              <div class="info-row">
                <dt>Last updated</dt>
                <dd>{{ issue.updatedAt | date:'MMM d, y' }}</dd>
              </div>
            </dl>
          </div>

          <!-- Admin update panel -->
          <div class="glass-card info-card" *ngIf="auth.isAdmin">
            <h3 class="info-card-title">Update Issue</h3>

            <div class="form-group" style="margin-bottom:14px">
              <label>Status</label>
              <select class="form-control" [(ngModel)]="updateForm.status">
                <option *ngFor="let s of statusOptions" [value]="s">{{ s.replace('_',' ') }}</option>
              </select>
            </div>

            <div class="form-group" style="margin-bottom:14px">
              <label>Priority</label>
              <select class="form-control" [(ngModel)]="updateForm.priority">
                <option *ngFor="let p of priorityOptions" [value]="p">{{ p }}</option>
              </select>
            </div>

            <div class="form-group" style="margin-bottom:16px">
              <label>Admin Notes</label>
              <textarea class="form-control" rows="3"
                [(ngModel)]="updateForm.adminNotes"
                placeholder="Add notes visible to citizens…"></textarea>
            </div>

            <button class="btn-primary" style="width:100%;justify-content:center"
              [disabled]="updating" (click)="submitUpdate()">
              <span class="spinner" *ngIf="updating" style="width:14px;height:14px;border-width:2px"></span>
              {{ updating ? 'Saving…' : 'Save changes' }}
            </button>

            <div class="alert alert-success" *ngIf="updateSuccess" style="margin-top:12px;margin-bottom:0">
              Issue updated successfully
            </div>
          </div>
        </div>
      </div>

      <!-- Confirm Delete Modal -->
      <div class="modal-backdrop" *ngIf="showDeleteConfirm">
        <div class="modal-box glass-card">
          <span class="modal-icon material-icons">warning</span>
          <h3>Delete this issue?</h3>
          <p>This action cannot be undone. The issue and all its data will be permanently removed.</p>
          <div class="modal-actions">
            <button class="btn-ghost" (click)="showDeleteConfirm = false">Cancel</button>
            <button class="btn-danger" (click)="deleteIssue()">Delete issue</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .back-link {
      display: inline-flex; align-items: center; gap: 6px;
      color: var(--slate-400); font-size: 13px; margin-bottom: 24px;
      text-decoration: none; transition: color var(--transition);
      &:hover { color: var(--cyan-500); }
      .material-icons { font-size: 18px; }
    }

    .detail-layout {
      display: grid;
      grid-template-columns: 1fr 340px;
      gap: 20px;
      align-items: start;

      @media (max-width: 1000px) { grid-template-columns: 1fr; }
    }

    .detail-main { padding: 32px; }

    .detail-header {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: 20px; flex-wrap: wrap; gap: 12px;
    }

    .detail-header-badges { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

    .cat-chip {
      font-size: 11px; padding: 3px 10px;
      background: rgba(99,102,241,0.1); color: #6366f1;
      border-radius: 4px; text-transform: uppercase;
      letter-spacing: 0.05em; font-weight: 600;
    }

    .detail-title {
      font-size: 24px; font-weight: 700; color: #fff;
      margin-bottom: 16px; line-height: 1.3;
    }

    .detail-meta {
      display: flex; flex-wrap: wrap; gap: 16px;
      font-size: 13px; color: var(--slate-400);

      span { display: flex; align-items: center; gap: 5px; }
      .material-icons { font-size: 15px; }
    }

    .detail-divider {
      height: 1px; background: rgba(255,255,255,0.06);
      margin: 24px 0;
    }

    .section-label {
      font-size: 11px; font-weight: 600; letter-spacing: 0.1em;
      text-transform: uppercase; color: var(--slate-400); margin-bottom: 10px;
    }

    .detail-description {
      color: var(--slate-300); font-size: 15px; line-height: 1.8;
    }

    .admin-note-box {
      margin-top: 20px; padding: 16px;
      background: rgba(99,102,241,0.08);
      border: 1px solid rgba(99,102,241,0.2);
      border-radius: var(--radius-sm);

      p { font-size: 14px; color: var(--slate-300); margin-top: 8px; }
    }

    .admin-note-head {
      display: flex; align-items: center; gap: 6px;
      font-size: 12px; font-weight: 600; color: #6366f1;
      text-transform: uppercase; letter-spacing: 0.06em;
      .material-icons { font-size: 16px; }
    }

    .detail-image {
      max-width: 100%; border-radius: var(--radius-md);
      border: 1px solid rgba(255,255,255,0.08);
      margin-top: 8px;
    }

    .detail-sidebar { display: flex; flex-direction: column; gap: 16px; }

    .info-card { padding: 22px; }

    .info-card-title {
      font-size: 13px; font-weight: 600;
      text-transform: uppercase; letter-spacing: 0.08em;
      color: var(--slate-400); margin-bottom: 16px;
    }

    .info-list { display: flex; flex-direction: column; gap: 12px; }

    .info-row {
      display: flex; align-items: center; justify-content: space-between;
      padding-bottom: 12px;
      border-bottom: 1px solid rgba(255,255,255,0.04);
      &:last-child { border-bottom: none; padding-bottom: 0; }
    }

    dt { font-size: 12px; color: var(--slate-500); }
    dd { font-size: 13px; color: var(--slate-200); font-weight: 500; }

    .modal-backdrop {
      position: fixed; inset: 0;
      background: rgba(0,0,0,0.6);
      display: flex; align-items: center; justify-content: center;
      z-index: 500;
      animation: fadeIn 0.2s ease;
    }

    .modal-box {
      padding: 36px; max-width: 420px; width: 90%;
      text-align: center;

      h3 { font-size: 20px; margin: 12px 0 8px; }
      p  { color: var(--slate-400); font-size: 14px; line-height: 1.6; }
    }

    .modal-icon {
      font-size: 40px; color: var(--warning);
    }

    .modal-actions {
      display: flex; gap: 12px; justify-content: center; margin-top: 24px;
    }

    .spinner {
      width: 14px; height: 14px;
      border: 2px solid rgba(0,0,0,0.2);
      border-top-color: var(--navy-950);
      border-radius: 50%;
      animation: spin 0.7s linear infinite;
      display: inline-block;
    }
  `]
})
export class IssueDetailComponent implements OnInit {
  private route        = inject(ActivatedRoute);
  private router       = inject(Router);
  private issueService = inject(IssueService);
  auth                 = inject(AuthService);

  issue: IssueResponse | null = null;
  loading = true;
  updating = false;
  updateSuccess = false;
  showDeleteConfirm = false;

  updateForm = { status: '' as IssueStatus, priority: '' as IssuePriority, adminNotes: '' };

  statusOptions: IssueStatus[] = ['PENDING','UNDER_REVIEW','IN_PROGRESS','RESOLVED','REJECTED','CLOSED'];
  priorityOptions: IssuePriority[] = ['LOW','MEDIUM','HIGH','CRITICAL'];

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.issueService.getIssueById(id).subscribe({
      next: (i) => {
        this.issue = i;
        this.updateForm.status     = i.status;
        this.updateForm.priority   = i.priority;
        this.updateForm.adminNotes = i.adminNotes || '';
        this.loading = false;
      },
      error: () => { this.loading = false; this.router.navigate(['/issues']); }
    });
  }

  submitUpdate(): void {
    if (!this.issue) return;
    this.updating = true;
    this.issueService.updateIssue(this.issue.id, this.updateForm).subscribe({
      next: (updated) => {
        this.issue = updated;
        this.updating = false;
        this.updateSuccess = true;
        setTimeout(() => (this.updateSuccess = false), 3000);
      },
      error: () => (this.updating = false)
    });
  }

  confirmDelete(): void { this.showDeleteConfirm = true; }

  deleteIssue(): void {
    if (!this.issue) return;
    this.issueService.deleteIssue(this.issue.id).subscribe({
      next: () => this.router.navigate(['/issues']),
      error: () => (this.showDeleteConfirm = false)
    });
  }
}
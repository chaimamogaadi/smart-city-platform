import { Component, inject } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { IssueService } from 'src/app/core/services/issue';

@Component({
  selector: 'app-issue-form',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  template: `
    <div class="page-container animate-fade-in">
      <div class="page-header">
        <a routerLink="/issues" class="back-link">
          <span class="material-icons">arrow_back</span> Back to issues
        </a>
        <h1>Report a City Issue</h1>
        <p>Help improve our community by reporting problems you encounter.</p>
      </div>

      <!-- Success -->
      <div class="success-card glass-card" *ngIf="submitted">
        <span class="material-icons success-icon">check_circle</span>
        <h2>Issue Reported!</h2>
        <p>Your report has been submitted. City staff will review it shortly.</p>
        <div style="display:flex;gap:12px;margin-top:24px">
          <a routerLink="/issues/new" class="btn-ghost" (click)="submitted=false">Report another</a>
          <a routerLink="/issues" class="btn-primary">View my issues</a>
        </div>
      </div>

      <div class="form-layout glass-card" *ngIf="!submitted">
        <form [formGroup]="form" (ngSubmit)="onSubmit()">

          <!-- Title -->
          <div class="form-section">
            <div class="form-section-label">Basic Information</div>
            <div class="form-group">
              <label>Issue Title *</label>
              <input type="text" class="form-control" formControlName="title"
                placeholder="e.g. Large pothole on Main St near bus stop" />
              <span class="form-error"
                *ngIf="form.get('title')?.touched && form.get('title')?.invalid">
                Title must be at least 5 characters
              </span>
            </div>

            <div class="form-group">
              <label>Description *</label>
              <textarea class="form-control" rows="4" formControlName="description"
                placeholder="Describe the problem in detail — when you noticed it, how severe it is, any safety risks…">
              </textarea>
              <span class="form-error"
                *ngIf="form.get('description')?.touched && form.get('description')?.invalid">
                Description must be at least 10 characters
              </span>
            </div>
          </div>

          <!-- Category grid -->
          <div class="form-section">
            <div class="form-section-label">Category *</div>
            <div class="category-grid">
              <button
                type="button"
                class="cat-btn"
                *ngFor="let c of categories"
                [class.selected]="form.get('category')?.value === c.value"
                (click)="form.get('category')?.setValue(c.value)"
              >
                <span class="material-icons">{{ c.icon }}</span>
                <span>{{ c.label }}</span>
              </button>
            </div>
            <span class="form-error"
              *ngIf="form.get('category')?.touched && form.get('category')?.invalid">
              Please select a category
            </span>
          </div>

          <!-- Priority & Location -->
          <div class="form-section">
            <div class="form-section-label">Details</div>
            <div class="form-row-2">
              <div class="form-group">
                <label>Priority</label>
                <select class="form-control" formControlName="priority">
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="CRITICAL">Critical</option>
                </select>
              </div>
              <div class="form-group">
                <label>Location Description *</label>
                <input type="text" class="form-control" formControlName="location"
                  placeholder="e.g. Corner of Oak Ave & 5th St" />
                <span class="form-error"
                  *ngIf="form.get('location')?.touched && form.get('location')?.invalid">
                  Location is required
                </span>
              </div>
            </div>

            <div class="form-row-2">
              <div class="form-group">
                <label>Latitude (optional)</label>
                <input type="number" class="form-control" formControlName="latitude"
                  placeholder="e.g. 40.7128" step="any" />
              </div>
              <div class="form-group">
                <label>Longitude (optional)</label>
                <input type="number" class="form-control" formControlName="longitude"
                  placeholder="e.g. -74.0060" step="any" />
              </div>
            </div>

            <div class="form-group">
              <label>Image URL (optional)</label>
              <input type="url" class="form-control" formControlName="imageUrl"
                placeholder="https://example.com/photo.jpg" />
            </div>
          </div>

          <div class="alert alert-error" *ngIf="errorMsg">
            <span class="material-icons" style="font-size:16px">error_outline</span>
            {{ errorMsg }}
          </div>

          <div class="form-actions">
            <a routerLink="/issues" class="btn-ghost">Cancel</a>
            <button type="submit" class="btn-primary"
              [disabled]="form.invalid || loading">
              <span class="spinner" *ngIf="loading"></span>
              <span class="material-icons" *ngIf="!loading">send</span>
              {{ loading ? 'Submitting…' : 'Submit Report' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .back-link {
      display: inline-flex; align-items: center; gap: 6px;
      color: var(--slate-400); font-size: 13px; margin-bottom: 16px;
      text-decoration: none; transition: color var(--transition);
      &:hover { color: var(--cyan-500); }
      .material-icons { font-size: 18px; }
    }

    .form-layout { padding: 36px; }

    .form-section {
      margin-bottom: 32px;
      padding-bottom: 28px;
      border-bottom: 1px solid rgba(255,255,255,0.05);
      &:last-of-type { border-bottom: none; margin-bottom: 0; }
    }

    .form-section-label {
      font-size: 11px; font-weight: 700;
      letter-spacing: 0.12em; text-transform: uppercase;
      color: var(--cyan-500); margin-bottom: 18px;
    }

    .form-group { margin-bottom: 16px; }

    .form-row-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      @media (max-width: 600px) { grid-template-columns: 1fr; }
    }

    .category-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
      gap: 10px;
      margin-bottom: 8px;
    }

    .cat-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 16px 8px;
      background: rgba(255,255,255,0.03);
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: var(--radius-md);
      color: var(--slate-400);
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      transition: all var(--transition);
      font-family: var(--font-body);

      .material-icons { font-size: 24px; transition: color var(--transition); }

      &:hover {
        border-color: rgba(0,212,255,0.3);
        color: var(--slate-200);
        background: rgba(0,212,255,0.04);
      }

      &.selected {
        background: rgba(0,212,255,0.1);
        border-color: var(--cyan-500);
        color: var(--cyan-400);
        .material-icons { color: var(--cyan-500); }
      }
    }

    .form-actions {
      display: flex; justify-content: flex-end; gap: 12px;
      margin-top: 28px; padding-top: 24px;
      border-top: 1px solid rgba(255,255,255,0.05);
    }

    .success-card {
      padding: 60px 40px; text-align: center;
      .success-icon { font-size: 56px; color: var(--success); margin-bottom: 16px; }
      h2 { font-size: 24px; margin-bottom: 8px; }
      p  { color: var(--slate-400); font-size: 15px; }
    }

    .spinner {
      width: 15px; height: 15px;
      border: 2px solid rgba(0,0,0,0.2);
      border-top-color: var(--navy-950);
      border-radius: 50%;
      animation: spin 0.7s linear infinite;
    }
  `]
})
export class IssueFormComponent {
  private fb           = inject(FormBuilder);
  private issueService = inject(IssueService);
  private router       = inject(Router);

  form = this.fb.group({
    title:       ['', [Validators.required, Validators.minLength(5)]],
    description: ['', [Validators.required, Validators.minLength(10)]],
    category:    ['', Validators.required],
    priority:    ['MEDIUM'],
    location:    ['', Validators.required],
    latitude:    [null as number | null],
    longitude:   [null as number | null],
    imageUrl:    [''],
  });

  loading   = false;
  submitted = false;
  errorMsg  = '';

  categories = [
    { label: 'Road Damage',   value: 'ROAD_DAMAGE',       icon: 'construction' },
    { label: 'Water Leak',    value: 'WATER_LEAK',         icon: 'water_drop' },
    { label: 'Electricity',   value: 'ELECTRICITY',        icon: 'bolt' },
    { label: 'Waste',         value: 'WASTE_MANAGEMENT',   icon: 'delete' },
    { label: 'Public Safety', value: 'PUBLIC_SAFETY',      icon: 'local_police' },
    { label: 'Parks & Green', value: 'PARKS_AND_GREEN',    icon: 'park' },
    { label: 'Noise',         value: 'NOISE_COMPLAINT',    icon: 'volume_up' },
    { label: 'Other',         value: 'OTHER',              icon: 'help_outline' },
  ];

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading  = true;
    this.errorMsg = '';

    const payload = { ...this.form.value };
    if (!payload.imageUrl) delete payload.imageUrl;
    if (!payload.latitude)  delete payload.latitude;
    if (!payload.longitude) delete payload.longitude;

    this.issueService.createIssue(payload as any).subscribe({
      next: () => { this.submitted = true; this.loading = false; },
      error: (err) => {
        this.errorMsg = err.error?.error || 'Failed to submit issue. Please try again.';
        this.loading  = false;
      }
    });
  }
}
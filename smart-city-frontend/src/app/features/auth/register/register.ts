import { Component, inject } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from 'src/app/core/services/auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  template: `
    <div class="auth-shell">
      <div class="auth-brand">
        <div class="brand-content">
          <div class="brand-logo">
            <span class="material-icons">location_city</span>
          </div>
          <h1>Join SmartCity</h1>
          <p>Become part of the community dedicated to improving our city's infrastructure and services.</p>
          <ul class="feature-list">
            <li *ngFor="let f of features">
              <span class="material-icons">check_circle</span> {{ f }}
            </li>
          </ul>
        </div>
      </div>

      <div class="auth-form-panel">
        <div class="auth-card animate-fade-in-up">
          <div class="auth-card-header">
            <h2>Create account</h2>
            <p>Already have one? <a routerLink="/login">Sign in</a></p>
          </div>

          <div class="alert alert-error" *ngIf="errorMsg">
            <span class="material-icons" style="font-size:16px">error_outline</span>
            {{ errorMsg }}
          </div>

          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="form-row">
              <div class="form-group">
                <label>Full Name</label>
                <input type="text" class="form-control" formControlName="fullName" placeholder="Jane Smith" />
                <span class="form-error"
                  *ngIf="form.get('fullName')?.touched && form.get('fullName')?.invalid">
                  At least 2 characters required
                </span>
              </div>
              <div class="form-group">
                <label>Phone (optional)</label>
                <input type="tel" class="form-control" formControlName="phone" placeholder="+1 555 000 0000" />
              </div>
            </div>

            <div class="form-group">
              <label>Email address</label>
              <input type="email" class="form-control" formControlName="email" placeholder="you@example.com" />
              <span class="form-error"
                *ngIf="form.get('email')?.touched && form.get('email')?.invalid">
                Valid email is required
              </span>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Password</label>
                <div class="password-wrap">
                  <input [type]="showPass ? 'text' : 'password'" class="form-control"
                    formControlName="password" placeholder="Min. 8 characters" />
                  <button type="button" class="pass-toggle" (click)="showPass = !showPass">
                    <span class="material-icons">{{ showPass ? 'visibility_off' : 'visibility' }}</span>
                  </button>
                </div>
                <span class="form-error"
                  *ngIf="form.get('password')?.touched && form.get('password')?.invalid">
                  Min. 8 characters required
                </span>
              </div>
              <div class="form-group">
                <label>Confirm Password</label>
                <input [type]="showPass ? 'text' : 'password'" class="form-control"
                  formControlName="confirmPassword" placeholder="Repeat password" />
                <span class="form-error" *ngIf="passwordMismatch">Passwords do not match</span>
              </div>
            </div>

            <button type="submit" class="btn-primary"
              [disabled]="loading || form.invalid || passwordMismatch"
              style="margin-top:24px; width:100%; justify-content:center">
              <span class="spinner" *ngIf="loading"></span>
              <span class="material-icons" *ngIf="!loading">person_add</span>
              {{ loading ? 'Creating account…' : 'Create account' }}
            </button>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    /* shares login styles — same auth-shell layout */
    .auth-shell {
      min-height: 100vh;
      display: flex;
    }

    .auth-brand {
      flex: 1;
      background: linear-gradient(145deg, var(--navy-900) 0%, var(--navy-800) 60%, var(--navy-700) 100%);
      padding: 60px;
      display: flex;
      align-items: center;
      position: relative;
      overflow: hidden;

      &::before {
        content: '';
        position: absolute;
        width: 500px; height: 500px;
        background: radial-gradient(circle, rgba(0,212,255,0.08) 0%, transparent 70%);
        top: -80px; right: -80px;
      }

      @media (max-width: 900px) { display: none; }
    }

    .brand-content {
      position: relative;
      z-index: 1;
      max-width: 420px;
    }

    .brand-logo {
      width: 60px; height: 60px;
      background: linear-gradient(135deg, var(--cyan-500), #0099cc);
      border-radius: 14px;
      display: flex; align-items: center; justify-content: center;
      margin-bottom: 24px;
      .material-icons { font-size: 30px; color: var(--navy-950); }
    }

    .auth-brand h1 {
      font-size: 34px; font-weight: 800;
      letter-spacing: -0.02em; margin-bottom: 14px;
      background: linear-gradient(135deg, #fff 0%, var(--cyan-400) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .auth-brand p { color: var(--slate-400); font-size: 15px; line-height: 1.7; margin-bottom: 32px; }

    .feature-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 10px;

      li {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 14px;
        color: var(--slate-300);
        .material-icons { font-size: 18px; color: var(--success); }
      }
    }

    .auth-form-panel {
      width: 520px;
      display: flex; align-items: center; justify-content: center;
      padding: 40px; background: var(--navy-950);
      @media (max-width: 900px) { width: 100%; }
    }

    .auth-card { width: 100%; }

    .auth-card-header {
      margin-bottom: 28px;
      h2 { font-size: 24px; font-weight: 700; color: #fff; margin-bottom: 4px; }
      p  { color: var(--slate-400); font-size: 14px; }
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 16px;
    }

    .form-group { margin-bottom: 16px; }

    .password-wrap {
      position: relative;
      .form-control { padding-right: 44px; }
    }

    .pass-toggle {
      position: absolute;
      right: 12px; top: 50%;
      transform: translateY(-50%);
      background: none; border: none;
      color: var(--slate-500); cursor: pointer;
      display: flex; align-items: center;
      transition: color var(--transition);
      &:hover { color: var(--slate-200); }
      .material-icons { font-size: 18px; }
    }

    .spinner {
      width: 16px; height: 16px;
      border: 2px solid rgba(5,13,26,0.3);
      border-top-color: var(--navy-950);
      border-radius: 50%;
      animation: spin 0.7s linear infinite;
    }
  `]
})
export class RegisterComponent {
  private fb     = inject(FormBuilder);
  private auth   = inject(AuthService);
  private router = inject(Router);

  form = this.fb.group({
    fullName:        ['', [Validators.required, Validators.minLength(2)]],
    email:           ['', [Validators.required, Validators.email]],
    phone:           [''],
    password:        ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required],
  });

  loading  = false;
  showPass = false;
  errorMsg = '';

  features = [
    'Report city issues instantly',
    'Track resolution progress in real time',
    'Get notified when issues are resolved',
    'Contribute to a smarter community',
  ];

  get passwordMismatch(): boolean {
    const p = this.form.value;
    return !!(p.password && p.confirmPassword && p.password !== p.confirmPassword);
  }

  onSubmit(): void {
    if (this.form.invalid || this.passwordMismatch) return;
    this.loading  = true;
    this.errorMsg = '';

    const { confirmPassword, ...payload } = this.form.value;
    this.auth.register(payload as any).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err) => {
        this.errorMsg = err.error?.error || 'Registration failed. Please try again.';
        this.loading  = false;
      },
    });
  }
}
import { Component, inject } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from 'src/app/core/services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  template: `
    <div class="auth-shell">
      <!-- Left brand panel -->
      <div class="auth-brand">
        <div class="brand-content">
          <div class="brand-logo">
            <span class="material-icons">location_city</span>
          </div>
          <h1>SmartCity Platform</h1>
          <p>Empowering citizens to build better communities through transparent issue reporting and resolution.</p>
          <div class="brand-stats">
            <div class="stat">
              <span class="stat-n">2.4k+</span>
              <span class="stat-l">Issues Resolved</span>
            </div>
            <div class="stat">
              <span class="stat-n">18k+</span>
              <span class="stat-l">Active Citizens</span>
            </div>
            <div class="stat">
              <span class="stat-n">94%</span>
              <span class="stat-l">Satisfaction Rate</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Right form panel -->
      <div class="auth-form-panel">
        <div class="auth-card animate-fade-in-up">
          <div class="auth-card-header">
            <h2>Welcome back</h2>
            <p>Sign in to your account to continue</p>
          </div>

          <div class="alert alert-error" *ngIf="errorMsg">
            <span class="material-icons" style="font-size:16px">error_outline</span>
            {{ errorMsg }}
          </div>

          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="form-group">
              <label>Email address</label>
              <input
                type="email"
                class="form-control"
                formControlName="email"
                placeholder="you@example.com"
              />
              <span class="form-error"
                *ngIf="form.get('email')?.touched && form.get('email')?.invalid">
                Valid email is required
              </span>
            </div>

            <div class="form-group" style="margin-top:16px">
              <label>Password</label>
              <div class="password-wrap">
                <input
                  [type]="showPass ? 'text' : 'password'"
                  class="form-control"
                  formControlName="password"
                  placeholder="••••••••"
                />
                <button type="button" class="pass-toggle" (click)="showPass = !showPass">
                  <span class="material-icons">{{ showPass ? 'visibility_off' : 'visibility' }}</span>
                </button>
              </div>
              <span class="form-error"
                *ngIf="form.get('password')?.touched && form.get('password')?.invalid">
                Password is required
              </span>
            </div>

            <button
              type="submit"
              class="btn-primary submit-btn"
              [disabled]="loading || form.invalid"
              style="margin-top:24px; width:100%; justify-content:center"
            >
              <span class="spinner" *ngIf="loading"></span>
              <span class="material-icons" *ngIf="!loading">login</span>
              {{ loading ? 'Signing in…' : 'Sign in' }}
            </button>
          </form>

          <p class="auth-switch">
            Don't have an account?
            <a routerLink="/register">Create one</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-shell {
      min-height: 100vh;
      display: flex;
    }

    .auth-brand {
      flex: 1;
      background: linear-gradient(145deg, var(--navy-900) 0%, var(--navy-800) 50%, var(--navy-700) 100%);
      padding: 60px;
      display: flex;
      align-items: center;
      position: relative;
      overflow: hidden;

      &::before {
        content: '';
        position: absolute;
        width: 600px; height: 600px;
        background: radial-gradient(circle, rgba(0,212,255,0.08) 0%, transparent 70%);
        top: -100px; right: -100px;
      }

      &::after {
        content: '';
        position: absolute;
        width: 400px; height: 400px;
        background: radial-gradient(circle, rgba(0,212,255,0.05) 0%, transparent 70%);
        bottom: -50px; left: -50px;
      }

      @media (max-width: 900px) { display: none; }
    }

    .brand-content {
      position: relative;
      z-index: 1;
      max-width: 440px;
    }

    .brand-logo {
      width: 64px; height: 64px;
      background: linear-gradient(135deg, var(--cyan-500), #0099cc);
      border-radius: 16px;
      display: flex; align-items: center; justify-content: center;
      margin-bottom: 28px;

      .material-icons { font-size: 32px; color: var(--navy-950); }
    }

    .auth-brand h1 {
      font-size: 36px;
      font-weight: 800;
      letter-spacing: -0.02em;
      margin-bottom: 16px;
      line-height: 1.1;
      background: linear-gradient(135deg, #fff 0%, var(--cyan-400) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .auth-brand p {
      color: var(--slate-400);
      font-size: 15px;
      line-height: 1.7;
      margin-bottom: 48px;
    }

    .brand-stats {
      display: flex;
      gap: 32px;
    }

    .stat {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .stat-n {
      font-family: var(--font-display);
      font-size: 28px;
      font-weight: 700;
      color: var(--cyan-500);
    }

    .stat-l {
      font-size: 12px;
      color: var(--slate-400);
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }

    .auth-form-panel {
      width: 480px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 40px;
      background: var(--navy-950);

      @media (max-width: 900px) {
        width: 100%;
      }
    }

    .auth-card {
      width: 100%;
    }

    .auth-card-header {
      margin-bottom: 32px;

      h2 {
        font-size: 26px;
        font-weight: 700;
        color: #fff;
        margin-bottom: 6px;
      }
      p { color: var(--slate-400); font-size: 14px; }
    }

    .form-group { margin-top: 0; }

    .password-wrap {
      position: relative;

      .form-control { padding-right: 44px; }
    }

    .pass-toggle {
      position: absolute;
      right: 12px; top: 50%;
      transform: translateY(-50%);
      background: none;
      border: none;
      color: var(--slate-500);
      cursor: pointer;
      display: flex;
      align-items: center;
      transition: color var(--transition);

      &:hover { color: var(--slate-200); }
      .material-icons { font-size: 18px; }
    }

    .submit-btn {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .spinner {
      width: 16px; height: 16px;
      border: 2px solid rgba(5,13,26,0.3);
      border-top-color: var(--navy-950);
      border-radius: 50%;
      animation: spin 0.7s linear infinite;
    }

    .auth-switch {
      text-align: center;
      margin-top: 24px;
      font-size: 14px;
      color: var(--slate-400);

      a { font-weight: 600; }
    }
  `]
})
export class LoginComponent {
  private fb     = inject(FormBuilder);
  private auth   = inject(AuthService);
  private router = inject(Router);

  form = this.fb.group({
    email:    ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  loading  = false;
  showPass = false;
  errorMsg = '';

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading  = true;
    this.errorMsg = '';

    this.auth.login(this.form.value as any).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err) => {
        this.errorMsg = err.error?.error || 'Invalid credentials. Please try again.';
        this.loading  = false;
      },
    });
  }
}
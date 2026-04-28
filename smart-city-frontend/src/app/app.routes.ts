import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { adminGuard } from './core/guards/admin-guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login').then(
        (m) => m.LoginComponent
      ),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register/register').then(
        (m) => m.RegisterComponent
      ),
  },
  {
    path: '',
    loadComponent: () =>
      import('./shared/components/layout/layout.component').then(
        (m) => m.LayoutComponent
      ),
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard').then(
            (m) => m.DashboardComponent
          ),
      },
      {
        path: 'issues',
        loadComponent: () =>
          import('./features/issues/issue-list/issue-list').then(
            (m) => m.IssueListComponent
          ),
      },
      {
        path: 'issues/new',
        loadComponent: () =>
          import('./features/issues/issue-form/issue-form').then(
            (m) => m.IssueFormComponent
          ),
      },
      {
        path: 'issues/:id',
        loadComponent: () =>
          import('./features/issues/issue-detail/issue-detail').then(
            (m) => m.IssueDetailComponent
          ),
      },
      {
        path: 'notifications',
        loadComponent: () =>
          import('./features/notifications/notifications').then(
            (m) => m.NotificationsComponent
          ),
      },
      {
        path: 'admin',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./features/admin/admin-dashboard/admin-dashboard').then(
            (m) => m.AdminDashboardComponent
          ),
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
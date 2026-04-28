import {
  Component, OnInit, OnDestroy, inject, signal
} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { AuthService } from 'src/app/core/services/auth';
import { NotificationService } from 'src/app/core/services/notification';
import { NavbarComponent } from '../navbar/navbar';
import { SidebarComponent } from '../sidebar/sidebar';
@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, CommonModule, SidebarComponent, NavbarComponent],
  template: `
    <div class="layout-shell">
      <app-sidebar [collapsed]="sidebarCollapsed()" />
      <div class="layout-main" [class.expanded]="sidebarCollapsed()">
        <app-navbar
          (toggleSidebar)="sidebarCollapsed.set(!sidebarCollapsed())"
        />
        <main class="layout-content">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styles: [`
    .layout-shell {
      display: flex;
      min-height: 100vh;
      background: var(--navy-950);
    }
    .layout-main {
      flex: 1;
      margin-left: 260px;
      transition: margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      &.expanded { margin-left: 72px; }
    }
    .layout-content {
      flex: 1;
      overflow-y: auto;
    }
    @media (max-width: 768px) {
      .layout-main { margin-left: 0; }
    }
  `],
})
export class LayoutComponent implements OnInit, OnDestroy {
  private auth         = inject(AuthService);
  private notifService = inject(NotificationService);
  private sub!:          Subscription;

  sidebarCollapsed = signal(false);

  ngOnInit(): void {
    // Subscribe to auth state — fires whenever user logs in/out
    this.sub = this.auth.currentUser$
      .pipe(filter(user => !!user))   // only when user is actually set
      .subscribe(user => {
        if (user?.userId) {
          // Small delay to ensure token is written to localStorage first
          setTimeout(() => {
            this.notifService.refreshUnreadCount(user.userId);
          }, 300);
        }
      });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}
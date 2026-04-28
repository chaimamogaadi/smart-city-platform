import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `<span [class]="badgeClass">{{ label }}</span>`,
  styles: [``]
})
export class StatusBadgeComponent {
  @Input() status = '';
  @Input() type: 'status' | 'priority' = 'status';

  get label(): string {
    return this.status.replace(/_/g, ' ');
  }

  get badgeClass(): string {
    const map: Record<string, string> = {
      PENDING:      'badge badge-pending',
      UNDER_REVIEW: 'badge badge-review',
      IN_PROGRESS:  'badge badge-progress',
      RESOLVED:     'badge badge-resolved',
      REJECTED:     'badge badge-rejected',
      CLOSED:       'badge badge-closed',
      CRITICAL:     'badge badge-critical',
      HIGH:         'badge badge-high',
      MEDIUM:       'badge badge-medium',
      LOW:          'badge badge-low',
    };
    return map[this.status] || 'badge badge-closed';
  }
}
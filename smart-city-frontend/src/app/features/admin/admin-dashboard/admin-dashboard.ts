import {
  Component, OnInit, OnDestroy, AfterViewInit,
  ElementRef, ViewChild, ChangeDetectorRef, inject, NgZone
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Chart, registerables } from 'chart.js';
import { catchError, of } from 'rxjs';

Chart.register(...registerables);

interface AuditLog {
  id: number; adminUserId: number; adminEmail: string;
  action: string; targetEntity: string; targetId: number;
  details: string; createdAt: string;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-container animate-fade-in">

      <div class="page-header">
        <h1>Admin Dashboard</h1>
        <p>City-wide overview and operational metrics</p>
      </div>

      <!-- KPI Row -->
      <div class="kpi-row">
        <div class="kpi glass-card"
             *ngFor="let k of kpiCards; let i=index"
             [style.animation-delay]="i*0.07+'s'">
          <div class="kpi-top">
            <div class="kpi-icon"
                 [style.background]="k.color+'22'"
                 [style.color]="k.color">
              <span class="material-icons">{{k.icon}}</span>
            </div>
            <span class="kpi-tag" [style.color]="k.color">{{k.tag}}</span>
          </div>
          <div class="kpi-value">{{k.value}}</div>
          <div class="kpi-label">{{k.label}}</div>
        </div>
      </div>

      <!-- Main Grid -->
      <div class="admin-grid">

        <!-- Chart -->
        <div class="glass-card chart-card">
          <div class="card-head"><h3>Issues by Status</h3></div>

          <div class="loading-spinner" style="min-height:180px" *ngIf="loadingCounts">
            <div class="spinner"></div>
          </div>
          <div class="empty-state" style="min-height:160px"
               *ngIf="!loadingCounts && !hasData">
            <span class="material-icons">pie_chart</span>
            <p>No issue data</p>
          </div>
          <ng-container *ngIf="!loadingCounts && hasData">
            <div class="chart-wrap">
              <canvas #statusChart></canvas>
            </div>
            <div class="chart-legend">
              <div class="legend-item" *ngFor="let l of legendItems">
                <span class="legend-dot" [style.background]="l.color"></span>
                <span class="legend-label">{{l.label}}</span>
                <span class="legend-value">{{l.value}}</span>
              </div>
            </div>
          </ng-container>
        </div>

        <!-- Audit Log -->
        <div class="glass-card audit-card">
          <div class="card-head" style="padding:20px 24px 16px">
            <h3>Recent Audit Log</h3>
            <span class="audit-count" *ngIf="!loadingLogs && auditLogs.length">
              {{auditLogs.length}} entries
            </span>
          </div>
          <div class="loading-spinner" style="min-height:120px" *ngIf="loadingLogs">
            <div class="spinner"></div>
          </div>
          <div class="empty-state" style="min-height:120px"
               *ngIf="!loadingLogs && !auditLogs.length">
            <span class="material-icons">history</span>
            <p>No audit logs found</p>
          </div>
          <div class="audit-list" *ngIf="!loadingLogs && auditLogs.length">
            <div class="audit-row" *ngFor="let log of auditLogs">
              <div class="audit-badge" [class]="actionClass(log.action)">
                {{formatAction(log.action)}}
              </div>
              <div class="audit-meta">
                <span class="audit-who">{{log.adminEmail}}</span>
                <span class="audit-target">
                  {{log.targetEntity}} #{{log.targetId}}
                </span>
              </div>
              <div class="audit-time">
                {{log.createdAt | date:'MMM d · h:mm a'}}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Status Table -->
      <div class="glass-card status-table-card"
           *ngIf="!loadingCounts && hasData">
        <div class="card-head" style="padding:20px 24px 16px">
          <h3>Status Breakdown</h3>
          <span style="font-size:12px;color:var(--slate-400)">
            {{totalIssues}} total
          </span>
        </div>
        <table class="data-table">
          <thead>
            <tr>
              <th>Status</th><th>Count</th>
              <th>Share</th><th style="width:200px">Bar</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let r of tableRows">
              <td>
                <span class="badge" [class]="r.cls">{{r.label}}</span>
              </td>
              <td style="font-weight:600;color:#fff">{{r.count}}</td>
              <td style="color:var(--slate-400)">
                {{r.pct | number:'1.1-1'}}%
              </td>
              <td>
                <div class="mini-bar">
                  <div class="mini-fill"
                       [style.width.%]="r.pct"
                       [style.background]="r.color">
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

    </div>
  `,
  styles: [`
    .kpi-row {
      display:grid;
      grid-template-columns:repeat(auto-fit,minmax(175px,1fr));
      gap:16px; margin-bottom:24px;
    }
    .kpi { padding:20px; animation:fadeInUp 0.4s ease both; }
    .kpi-top {
      display:flex; align-items:center;
      justify-content:space-between; margin-bottom:14px;
    }
    .kpi-icon {
      width:44px; height:44px; border-radius:10px;
      display:flex; align-items:center; justify-content:center;
      .material-icons { font-size:22px; }
    }
    .kpi-tag {
      font-size:10px; font-weight:700;
      text-transform:uppercase; letter-spacing:0.07em;
    }
    .kpi-value {
      font-family:var(--font-display); font-size:34px;
      font-weight:700; color:#fff; line-height:1; margin-bottom:6px;
    }
    .kpi-label {
      font-size:11px; color:var(--slate-400);
      text-transform:uppercase; letter-spacing:0.07em;
    }
    .admin-grid {
      display:grid; grid-template-columns:300px 1fr;
      gap:20px; align-items:start; margin-bottom:20px;
      @media(max-width:1000px) { grid-template-columns:1fr; }
    }
    .chart-card { padding:24px; }
    .card-head {
      display:flex; align-items:center;
      justify-content:space-between; margin-bottom:16px;
      h3 { font-size:15px; font-weight:600; }
    }
    .chart-wrap {
      height:190px; display:flex;
      align-items:center; justify-content:center;
      canvas { max-height:180px !important; }
    }
    .chart-legend {
      display:flex; flex-direction:column;
      gap:8px; margin-top:16px;
    }
    .legend-item {
      display:flex; align-items:center;
      gap:8px; font-size:12px;
    }
    .legend-dot { width:9px; height:9px; border-radius:50%; flex-shrink:0; }
    .legend-label { flex:1; color:var(--slate-400); }
    .legend-value {
      font-weight:600; color:var(--slate-200);
      min-width:24px; text-align:right;
    }
    .audit-card { overflow:hidden; }
    .audit-count {
      font-size:11px; color:var(--slate-500);
      background:rgba(255,255,255,0.05);
      padding:3px 10px; border-radius:10px;
    }
    .audit-list { display:flex; flex-direction:column; }
    .audit-row {
      display:flex; align-items:center; gap:12px;
      padding:12px 24px;
      border-bottom:1px solid rgba(255,255,255,0.04);
      &:last-child { border-bottom:none; }
      &:hover { background:rgba(0,212,255,0.03); }
    }
    .audit-badge {
      font-size:9px; font-weight:700; letter-spacing:0.06em;
      text-transform:uppercase; padding:3px 8px;
      border-radius:4px; white-space:nowrap; flex-shrink:0;
      background:rgba(0,212,255,0.1); color:var(--cyan-500);
      &.action-resolve {
        background:rgba(16,185,129,0.1); color:#10b981;
      }
      &.action-reject {
        background:rgba(239,68,68,0.1); color:#ef4444;
      }
      &.action-note {
        background:rgba(99,102,241,0.1); color:#6366f1;
      }
    }
    .audit-meta {
      flex:1; min-width:0;
      display:flex; flex-direction:column; gap:2px;
    }
    .audit-who {
      font-size:12px; color:var(--slate-300); font-weight:500;
      white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
    }
    .audit-target { font-size:11px; color:var(--slate-500); }
    .audit-time {
      font-size:11px; color:var(--slate-500);
      white-space:nowrap; flex-shrink:0;
    }
    .status-table-card { overflow:hidden; }
    .mini-bar {
      height:6px; background:rgba(255,255,255,0.06);
      border-radius:3px; overflow:hidden;
    }
    .mini-fill {
      height:100%; border-radius:3px;
      transition:width 1s ease;
    }
  `]
})
export class AdminDashboardComponent
  implements OnInit, AfterViewInit, OnDestroy {

  // Canvas setter — fires the moment Angular renders the canvas element
  private _chartCanvas: ElementRef<HTMLCanvasElement> | null = null;

  @ViewChild('statusChart')
  set statusChart(el: ElementRef<HTMLCanvasElement>) {
    if (el && el !== this._chartCanvas) {
      this._chartCanvas = el;
      // Canvas just appeared in DOM — build chart immediately
      this.zone.runOutsideAngular(() => {
        requestAnimationFrame(() => this.buildChart());
      });
    }
  }

  private http = inject(HttpClient);
  private cdr  = inject(ChangeDetectorRef);
  private zone = inject(NgZone);

  // ── State ───────────────────────────────────────────────────────
  counts:       Record<string, number> = {};
  auditLogs:    AuditLog[]             = [];
  totalUsers    = 4;
  loadingCounts = true;
  loadingLogs   = true;
  private chart: Chart | null = null;

  readonly COLORS = ['#f59e0b','#6366f1','#00d4ff','#10b981','#ef4444','#94a3b8'];
  readonly ORDER  = ['PENDING','UNDER_REVIEW','IN_PROGRESS','RESOLVED','REJECTED','CLOSED'];

  // ── Derived ─────────────────────────────────────────────────────
  get hasData(): boolean {
    return Object.values(this.counts).some(v => v > 0);
  }

  get totalIssues(): number {
    return Object.values(this.counts).reduce((a, b) => a + b, 0);
  }

  get kpiCards() {
    return [
      { label:'Total Users',  value:this.totalUsers,              icon:'people',          color:'#6366f1', tag:'registered'  },
      { label:'Total Issues', value:this.totalIssues,             icon:'report_problem',  color:'#f59e0b', tag:'all time'    },
      { label:'Pending',      value:this.counts['PENDING']     ??0,icon:'pending_actions',color:'#ef4444', tag:'need action' },
      { label:'In Progress',  value:this.counts['IN_PROGRESS'] ??0,icon:'autorenew',      color:'#00d4ff', tag:'active'      },
      { label:'Resolved',     value:this.counts['RESOLVED']    ??0,icon:'check_circle',   color:'#10b981', tag:'completed'   },
    ];
  }

  get legendItems() {
    return this.ORDER.map((s, i) => ({
      label: s.replace(/_/g, ' '),
      value: this.counts[s] ?? 0,
      color: this.COLORS[i],
    }));
  }

  get tableRows() {
    const total = this.totalIssues || 1;
    const cls: Record<string, string> = {
      PENDING:      'badge badge-pending',
      UNDER_REVIEW: 'badge badge-review',
      IN_PROGRESS:  'badge badge-progress',
      RESOLVED:     'badge badge-resolved',
      REJECTED:     'badge badge-rejected',
      CLOSED:       'badge badge-closed',
    };
    return this.ORDER.map((s, i) => ({
      label: s.replace(/_/g, ' '),
      count: this.counts[s] ?? 0,
      pct:   ((this.counts[s] ?? 0) / total) * 100,
      color: this.COLORS[i],
      cls:   cls[s] ?? 'badge badge-closed',
    }));
  }

  // ── Lifecycle ────────────────────────────────────────────────────
  ngOnInit(): void {
    // Nothing here — all loading deferred to ngAfterViewInit
  }

  ngAfterViewInit(): void {
    // Use rAF to defer past the current paint cycle
    // This prevents blocking the browser's initial render
    requestAnimationFrame(() => {
      this.fetchCounts();
      this.fetchAuditLogs();
    });
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  // ── Fetchers ─────────────────────────────────────────────────────
  private fetchCounts(): void {
    this.http
      .get<Record<string, number>>(
        'http://localhost:8082/api/issues/stats/status-counts'
      )
      .pipe(catchError(() => of({} as Record<string, number>)))
      .subscribe(data => {
        this.zone.run(() => {
          this.counts        = data ?? {};
          this.loadingCounts = false;
          this.cdr.detectChanges();
          // Chart will auto-build via the @ViewChild setter
          // once *ngIf renders the canvas
        });
      });
  }

  private fetchAuditLogs(): void {
    this.http
      .get<any>(
        'http://localhost:8084/api/admin/audit-logs?page=0&size=10'
      )
      .pipe(catchError(() => of({ content: [] })))
      .subscribe(data => {
        this.zone.run(() => {
          this.auditLogs   = Array.isArray(data?.content) ? data.content : [];
          this.loadingLogs = false;
          this.cdr.detectChanges();
        });
      });
  }

  // ── Chart ────────────────────────────────────────────────────────
  private buildChart(): void {
    const canvas = this._chartCanvas?.nativeElement;
    if (!canvas) return;

    this.chart?.destroy();

    this.chart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels:   this.ORDER.map(s => s.replace(/_/g, ' ')),
        datasets: [{
          data:            this.ORDER.map(s => this.counts[s] ?? 0),
          backgroundColor: this.COLORS,
          borderColor:     'rgba(10,22,40,0.8)',
          borderWidth:     2,
          hoverOffset:     6,
        }],
      },
      options: {
        cutout: '68%',
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: 'rgba(10,22,40,0.95)',
            titleColor:      '#fff',
            bodyColor:       '#94a3b8',
            borderColor:     'rgba(0,212,255,0.2)',
            borderWidth:     1,
            padding:         10,
          },
        },
        responsive:          true,
        maintainAspectRatio: false,
        animation:           { duration: 500 },
      },
    });
  }

  // ── Helpers ──────────────────────────────────────────────────────
  formatAction(a: string): string {
    return a.replace(/_/g, ' ').toLowerCase();
  }

  actionClass(a: string): string {
    const l = a.toLowerCase();
    if (l.includes('resolve')) return 'audit-badge action-resolve';
    if (l.includes('reject'))  return 'audit-badge action-reject';
    if (l.includes('note'))    return 'audit-badge action-note';
    return 'audit-badge';
  }
}
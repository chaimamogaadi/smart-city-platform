import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { DashboardStatsResponse } from '../models/notification.model';

export interface AuditLogResponse {
  id:           number;
  adminUserId:  number;
  adminEmail:   string;
  action:       string;
  targetEntity: string;
  targetId:     number;
  details:      string;
  createdAt:    string;
}

export interface PageResponse<T> {
  content:       T[];
  totalElements: number;
  totalPages:    number;
  number:        number;
}

const EMPTY_STATS: DashboardStatsResponse = {
  totalUsers:       0,
  totalIssues:      0,
  pendingIssues:    0,
  resolvedIssues:   0,
  inProgressIssues: 0,
  issuesByStatus:   {},
  issuesByCategory: {},
};

const EMPTY_PAGE: PageResponse<AuditLogResponse> = {
  content: [], totalElements: 0, totalPages: 0, number: 0,
};

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);

  getDashboardStats(): Observable<DashboardStatsResponse> {
    return this.http
      .get<DashboardStatsResponse>('/api/admin/dashboard')
      .pipe(
        map(res => res ?? EMPTY_STATS),
        catchError(() => of(EMPTY_STATS))
      );
  }

  getAuditLogs(page = 0, size = 10): Observable<PageResponse<AuditLogResponse>> {
    return this.http
      .get<PageResponse<AuditLogResponse>>(
        `/api/admin/audit-logs?page=${page}&size=${size}`
      )
      .pipe(
        map(res => res ?? EMPTY_PAGE),
        catchError(() => of(EMPTY_PAGE))
      );
  }
}
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  CreateIssueRequest,
  IssueCategory,
  IssueResponse,
  IssueStatus,
  PageResponse,
  UpdateIssueRequest,
} from '../models/issue.model';

@Injectable({ providedIn: 'root' })
export class IssueService {
  private readonly http = inject(HttpClient);
  private readonly base = '/api/issues';

  createIssue(request: CreateIssueRequest): Observable<IssueResponse> {
    return this.http.post<IssueResponse>(this.base, request);
  }

  getIssueById(id: number): Observable<IssueResponse> {
    return this.http.get<IssueResponse>(`${this.base}/${id}`);
  }

  getAllIssues(
    page = 0,
    size = 10,
    status?: IssueStatus,
    category?: IssueCategory
  ): Observable<PageResponse<IssueResponse>> {
    let params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sortBy', 'createdAt');

    if (status) params = params.set('status', status);
    if (category) params = params.set('category', category);

    return this.http.get<PageResponse<IssueResponse>>(this.base, { params });
  }

  getMyIssues(page = 0, size = 10): Observable<PageResponse<IssueResponse>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PageResponse<IssueResponse>>(
      `${this.base}/my-issues`,
      { params }
    );
  }

  updateIssue(id: number, request: UpdateIssueRequest): Observable<IssueResponse> {
    return this.http.put<IssueResponse>(`${this.base}/${id}`, request);
  }

  deleteIssue(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  getStatusCounts(): Observable<Record<string, number>> {
    return this.http.get<Record<string, number>>(
      `${this.base}/stats/status-counts`
    );
  }
}
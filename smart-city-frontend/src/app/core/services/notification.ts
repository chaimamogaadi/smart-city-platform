import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { NotificationResponse } from '../models/notification.model';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly http = inject(HttpClient);
  private readonly base = '/api/notifications';

  private unreadCountSubject = new BehaviorSubject<number>(0);
  unreadCount$ = this.unreadCountSubject.asObservable();

  getUserNotifications(userId: number): Observable<NotificationResponse[]> {
    return this.http.get<NotificationResponse[]>(`${this.base}/user/${userId}`);
  }

  getUnreadCount(userId: number): Observable<{ count: number }> {
    return this.http
      .get<{ count: number }>(`${this.base}/user/${userId}/unread-count`)
      .pipe(tap((res) => this.unreadCountSubject.next(res.count)));
  }

  markAsRead(notificationId: number): Observable<void> {
    return this.http
      .patch<void>(`${this.base}/${notificationId}/read`, {})
      .pipe(
        tap(() =>
          this.unreadCountSubject.next(
            Math.max(0, this.unreadCountSubject.value - 1)
          )
        )
      );
  }

  markAllAsRead(userId: number): Observable<void> {
    return this.http
      .patch<void>(`${this.base}/user/${userId}/read-all`, {})
      .pipe(tap(() => this.unreadCountSubject.next(0)));
  }

  refreshUnreadCount(userId: number): void {
    this.getUnreadCount(userId).subscribe();
  }
}
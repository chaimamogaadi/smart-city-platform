import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import {
  AuthResponse, LoginRequest,
  RegisterRequest, UserResponse,
} from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {

  static readonly TOKEN_KEY = 'sc_token';
  static readonly USER_KEY  = 'sc_user';

  private readonly http = inject(HttpClient);

  private currentUserSubject = new BehaviorSubject<AuthResponse | null>(
    this.loadStoredUser()
  );

  currentUser$ = this.currentUserSubject.asObservable();

  get currentUser(): AuthResponse | null {
    return this.currentUserSubject.value;
  }

  get token(): string | null {
    return localStorage.getItem(AuthService.TOKEN_KEY);
  }

  get isLoggedIn(): boolean {
    return !!this.token;
  }

  get isAdmin(): boolean {
    return this.currentUser?.role === 'ROLE_ADMIN';
  }

  get isModerator(): boolean {
    return this.currentUser?.role === 'ROLE_MODERATOR';
  }

  get isPrivileged(): boolean {
    return this.isAdmin || this.isModerator;
  }

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>('/api/auth/register', request)
      .pipe(tap(res => this.storeAuth(res)));
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>('/api/auth/login', request)
      .pipe(tap(res => this.storeAuth(res)));
  }

  logout(): void {
    localStorage.removeItem(AuthService.TOKEN_KEY);
    localStorage.removeItem(AuthService.USER_KEY);
    this.currentUserSubject.next(null);
  }

  getProfile(userId: number): Observable<UserResponse> {
    return this.http.get<UserResponse>(`/api/users/${userId}`);
  }

  private storeAuth(response: AuthResponse): void {
    // Write storage synchronously FIRST
    localStorage.setItem(AuthService.TOKEN_KEY, response.token);
    localStorage.setItem(AuthService.USER_KEY, JSON.stringify(response));
    // Then emit on next tick — guarantees interceptor reads the token correctly
    Promise.resolve().then(() => {
      this.currentUserSubject.next(response);
    });
  }

  private loadStoredUser(): AuthResponse | null {
    try {
      const stored = localStorage.getItem(AuthService.USER_KEY);
      return stored ? (JSON.parse(stored) as AuthResponse) : null;
    } catch {
      return null;
    }
  }
}
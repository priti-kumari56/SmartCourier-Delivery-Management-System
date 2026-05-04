import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { AuthResponse } from '../models/models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  
  private readonly API_URL = '/auth';

  // State using signals
  private _user = signal<AuthResponse | null>(this.getUserFromStorage());
  
  user = this._user.asReadonly();
  isAuthenticated = computed(() => !!this._user());

  login(credentials: any): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/login`, credentials).pipe(
      tap(response => {
        localStorage.setItem('token', response.token);
        localStorage.setItem('role', response.role);
        localStorage.setItem('user', JSON.stringify(response));
        this._user.set(response);
      })
    );
  }

  signup(userData: any): Observable<any> {
    return this.http.post(`${this.API_URL}/signup`, userData);
  }

  logout() {
    localStorage.clear();
    this._user.set(null);
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getRole(): string | null {
    return localStorage.getItem('role');
  }

  getUser(): AuthResponse | null {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  getUserFromStorage(): AuthResponse | null {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  currentUser(): AuthResponse | null {
    return this.user();
  }

  getCurrentCustomerId(): number {
    const user = this.getUser();
    return user?.id || 0;
  }

  getCurrentCustomerEmail(): string {
    const user = this.getUser();
    return user?.email || '';
  }

  isMyDelivery(delivery: any): boolean {
    if (!delivery) return false;
    const myId = this.getCurrentCustomerId();
    
    // Match ONLY by ID for strict account isolation
    return delivery.customerId === myId;
  }

  register(data: any): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/signup`, data);
  }

  getAllUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/users`);
  }

  deleteUser(id: number): Observable<any> {
    return this.http.delete(`${this.API_URL}/users/${id}`);
  }

  getUserById(id: number): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/users/${id}`);
  }
}

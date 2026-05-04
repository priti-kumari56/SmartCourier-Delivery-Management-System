import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { 
  DashboardResponse, 
  DeliveryResponse, 
  ReportResponse, 
  TrackingEvent 
} from '../models/models';

export interface AdminDeliveryRequest {
  trackingNumber: string;
  customerId: number;
  customerEmail?: string;
  serviceType: string;
  status: string;
  senderCity?: string;
  receiverCity?: string;
  charges?: number;
}

export interface AdminDelivery {
  id: number;
  trackingNumber: string;
  customerId: number;
  customerEmail: string;
  serviceType: string;
  status: string;
  senderCity: string;
  receiverCity: string;
  charges: number;
  exceptionReason: string;
  resolvedNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface TrackingEventResponse {
  id: number;
  trackingNumber: string;
  deliveryId: number;
  status: string;
  location: string;
  description: string;
  eventTime: string;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private http = inject(HttpClient);
  private readonly apiUrl = '';

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token')
               || localStorage.getItem('authToken')
               || sessionStorage.getItem('token')
               || sessionStorage.getItem('authToken');
    
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  // 1. Dashboard
  getDashboard(): Observable<DashboardResponse> {
    return this.http.get<DashboardResponse>(`${this.apiUrl}/admin/dashboard`, { headers: this.getHeaders() });
  }

  // 2. Get all admin deliveries
  getAllDeliveries(): Observable<AdminDelivery[]> {
    return this.http.get<AdminDelivery[]>(`${this.apiUrl}/admin/deliveries`, { headers: this.getHeaders() });
  }

  // 3. Create delivery
  createDelivery(data: AdminDeliveryRequest): Observable<AdminDelivery> {
    return this.http.post<AdminDelivery>(`${this.apiUrl}/admin/deliveries`, data, { headers: this.getHeaders() });
  }

  // 4. Get delivery by id
  getDeliveryById(id: number): Observable<AdminDelivery> {
    return this.http.get<AdminDelivery>(`${this.apiUrl}/admin/deliveries/${id}`, { headers: this.getHeaders() });
  }

  // 5. Update status — status is QUERY PARAM
  updateStatus(id: number, status: string): Observable<AdminDelivery> {
    return this.http.put<AdminDelivery>(
      `${this.apiUrl}/admin/deliveries/${id}/status`,
      {},
      { 
        params: { status: status },
        headers: this.getHeaders()
      }
    );
  }

  // 6. Resolve delivery — body required
  resolveDelivery(id: number, resolvedNote: string, newStatus: string): Observable<AdminDelivery> {
    return this.http.put<AdminDelivery>(
      `${this.apiUrl}/admin/deliveries/${id}/resolve`,
      { resolvedNote, newStatus },
      { headers: this.getHeaders() }
    );
  }

  // 7. Flag delivery — reason is QUERY PARAM
  flagDelivery(id: number, reason: string): Observable<AdminDelivery> {
    return this.http.put<AdminDelivery>(
      `${this.apiUrl}/admin/deliveries/${id}/flag`,
      {},
      { 
        params: { reason: reason },
        headers: this.getHeaders()
      }
    );
  }

  // 8. Delete delivery
  deleteDelivery(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/admin/deliveries/${id}`, { headers: this.getHeaders() });
  }

  // 9. Get by status
  getByStatus(status: string): Observable<AdminDelivery[]> {
    return this.http.get<AdminDelivery[]>(`${this.apiUrl}/admin/deliveries/status/${status}`, { headers: this.getHeaders() });
  }

  // 10. Reports
  getReports(): Observable<ReportResponse> {
    return this.http.get<ReportResponse>(`${this.apiUrl}/admin/reports`, { headers: this.getHeaders() });
  }

  // 11. Feign track
  feignTrack(trackingNumber: string): Observable<TrackingEventResponse[]> {
    return this.http.get<TrackingEventResponse[]>(
      `${this.apiUrl}/admin/feign/tracking/${trackingNumber}`,
      { headers: this.getHeaders() }
    );
  }

  // 12. Feign all deliveries
  feignDeliveries(): Observable<DeliveryResponse[]> {
    return this.http.get<DeliveryResponse[]>(`${this.apiUrl}/admin/feign/deliveries`, { headers: this.getHeaders() });
  }

  // 13. Feign delivery by id
  feignDeliveryById(id: number): Observable<DeliveryResponse> {
    return this.http.get<DeliveryResponse>(`${this.apiUrl}/admin/feign/deliveries/${id}`, { headers: this.getHeaders() });
  }

  // 14. Get all users
  getUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/auth/users`, { headers: this.getHeaders() });
  }

  // 15. Get user by id
  getUserById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/auth/users/${id}`, { headers: this.getHeaders() });
  }

  // 16. Delete user
  deleteUser(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/auth/users/${id}`, { headers: this.getHeaders() });
  }
}

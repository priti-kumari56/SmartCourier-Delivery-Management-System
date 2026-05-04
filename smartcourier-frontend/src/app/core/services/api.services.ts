import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Delivery, DeliveryStatus, TrackingResponse, DashboardResponse, ReportResponse, User } from '../models/models';

@Injectable({ providedIn: 'root' })
export class DeliveryService {
  private readonly API_URL = '/delivery';
  constructor(private http: HttpClient) {}

  createDelivery(delivery: Delivery): Observable<Delivery> {
    return this.http.post<Delivery>(this.API_URL, delivery);
  }

  getDeliveries(): Observable<Delivery[]> {
    return this.http.get<Delivery[]>(this.API_URL);
  }

  getDeliveryById(id: number): Observable<Delivery> {
    return this.http.get<Delivery>(`${this.API_URL}/${id}`);
  }

  deleteDelivery(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }

  trackByNumber(trackingNumber: string): Observable<Delivery> {
    return this.http.get<Delivery>(`${this.API_URL}/track/${trackingNumber}`);
  }

  getDeliveriesByCustomer(customerId: number): Observable<Delivery[]> {
    return this.http.get<Delivery[]>(`${this.API_URL}/customer/${customerId}`);
  }

  updateStatus(id: number, status: DeliveryStatus): Observable<void> {
    return this.http.put<void>(`${this.API_URL}/${id}/status`, null, { params: { status } });
  }

  schedulePickup(id: number, scheduleDate: string): Observable<void> {
    return this.http.put<void>(`${this.API_URL}/${id}/schedule`, null, { params: { scheduleDate } });
  }
}

@Injectable({ providedIn: 'root' })
export class TrackingService {
  private readonly API_URL = '/tracking';
  constructor(private http: HttpClient) {}

  addEvent(event: any): Observable<void> {
    return this.http.post<void>(`${this.API_URL}/event`, event);
  }

  addProof(formData: FormData): Observable<void> {
    return this.http.post<void>(`${this.API_URL}/proof`, formData);
  }

  uploadDocument(formData: FormData): Observable<void> {
    return this.http.post<void>(`${this.API_URL}/documents/upload`, formData);
  }

  getHistory(trackingNumber: string): Observable<TrackingResponse> {
    return this.http.get<TrackingResponse>(`${this.API_URL}/${trackingNumber}`);
  }

  getProof(trackingNumber: string): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/proof/${trackingNumber}`);
  }

  getDocuments(trackingNumber: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/documents/${trackingNumber}`);
  }

  downloadDocument(id: number): Observable<Blob> {
    return this.http.get(`${this.API_URL}/documents/download/${id}`, { responseType: 'blob' });
  }

  getTrackingByDeliveryId(deliveryId: number): Observable<TrackingResponse> {
    return this.http.get<TrackingResponse>(`${this.API_URL}/delivery/${deliveryId}`);
  }
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly API_URL = '/admin';
  constructor(private http: HttpClient) {}

  getDashboardKpis(): Observable<DashboardResponse> {
    return this.http.get<DashboardResponse>(`${this.API_URL}/dashboard`);
  }

  getReports(): Observable<ReportResponse> {
    return this.http.get<ReportResponse>(`${this.API_URL}/reports`);
  }

  getAdminDeliveries(): Observable<Delivery[]> {
    return this.http.get<Delivery[]>(`${this.API_URL}/deliveries`);
  }

  createAdminDelivery(delivery: any): Observable<Delivery> {
    return this.http.post<Delivery>(`${this.API_URL}/deliveries`, delivery);
  }

  getAdminDeliveryById(id: number): Observable<Delivery> {
    return this.http.get<Delivery>(`${this.API_URL}/deliveries/${id}`);
  }

  deleteAdminDelivery(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/deliveries/${id}`);
  }

  updateAdminStatus(id: number, status: string): Observable<void> {
    return this.http.put<void>(`${this.API_URL}/deliveries/${id}/status`, null, { params: { status } });
  }

  resolveException(id: number, resolvedNote: string, newStatus: string): Observable<void> {
    return this.http.put<void>(`${this.API_URL}/deliveries/${id}/resolve`, { resolvedNote, newStatus });
  }

  flagException(id: number): Observable<void> {
    return this.http.put<void>(`${this.API_URL}/deliveries/${id}/flag`, null);
  }

  getDeliveriesByStatus(status: string): Observable<Delivery[]> {
    return this.http.get<Delivery[]>(`${this.API_URL}/deliveries/status/${status}`);
  }

  // Feign Endpoints
  getFeignTracking(trackingNumber: string): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/feign/tracking/${trackingNumber}`);
  }

  getFeignDeliveries(): Observable<Delivery[]> {
    return this.http.get<Delivery[]>(`${this.API_URL}/feign/deliveries`);
  }

  getFeignDeliveryById(id: number): Observable<Delivery> {
    return this.http.get<Delivery>(`${this.API_URL}/feign/deliveries/${id}`);
  }
}

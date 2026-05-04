import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DeliveryRequest, DeliveryResponse, DeliveryStatus } from '../models/models';

@Injectable({
  providedIn: 'root'
})
export class DeliveryService {
  private http = inject(HttpClient);
  private readonly API_URL = '/delivery';

  getAllDeliveries(): Observable<DeliveryResponse[]> {
    return this.http.get<DeliveryResponse[]>(this.API_URL);
  }

  createDelivery(data: DeliveryRequest): Observable<DeliveryResponse> {
    return this.http.post<DeliveryResponse>(this.API_URL, data);
  }

  getDeliveryById(id: number): Observable<DeliveryResponse> {
    return this.http.get<DeliveryResponse>(`${this.API_URL}/${id}`);
  }

  deleteDelivery(id: number): Observable<string> {
    return this.http.delete(`${this.API_URL}/${id}`, { responseType: 'text' });
  }

  updateStatus(id: number, status: string): Observable<DeliveryResponse> {
    return this.http.put<DeliveryResponse>(`${this.API_URL}/${id}/status?status=${status}`, {});
  }

  scheduleDelivery(id: number, scheduledPickup: string): Observable<DeliveryResponse> {
    return this.http.put<DeliveryResponse>(`${this.API_URL}/${id}/schedule?scheduledPickup=${scheduledPickup}`, {});
  }

  trackByNumber(trackingNumber: string): Observable<DeliveryResponse> {
    return this.http.get<DeliveryResponse>(`${this.API_URL}/track/${trackingNumber}`);
  }

  getByCustomer(customerId: number): Observable<DeliveryResponse[]> {
    return this.http.get<DeliveryResponse[]>(`${this.API_URL}/customer/${customerId}`);
  }

  getDeliveriesByCustomer(customerId: number): Observable<DeliveryResponse[]> {
    return this.getByCustomer(customerId);
  }

  schedulePickup(id: number, scheduledPickup: string): Observable<DeliveryResponse> {
    return this.scheduleDelivery(id, scheduledPickup);
  }
}

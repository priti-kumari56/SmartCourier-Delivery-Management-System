import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { 
  TrackingEvent, 
  TrackingEventRequest, 
  DeliveryProof, 
  DeliveryProofRequest, 
  Document 
} from '../models/models';

@Injectable({
  providedIn: 'root'
})
export class TrackingService {
  private http = inject(HttpClient);
  private readonly API_URL = '/tracking';

  submitProof(data: DeliveryProofRequest): Observable<DeliveryProof> {
    return this.http.post<DeliveryProof>(`${this.API_URL}/proof`, data);
  }

  addEvent(data: TrackingEventRequest): Observable<TrackingEvent> {
    return this.http.post<TrackingEvent>(`${this.API_URL}/event`, data);
  }

  uploadDocument(trackingNumber: string, deliveryId: number, file: File): Observable<Document> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<Document>(
      `${this.API_URL}/documents/upload?trackingNumber=${trackingNumber}&deliveryId=${deliveryId}`, 
      formData
    );
  }

  getTracking(trackingNumber: string): Observable<TrackingEvent[]> {
    return this.http.get<TrackingEvent[]>(`${this.API_URL}/${trackingNumber}`);
  }

  getProof(trackingNumber: string): Observable<DeliveryProof> {
    return this.http.get<DeliveryProof>(`${this.API_URL}/proof/${trackingNumber}`);
  }

  getDocuments(trackingNumber: string): Observable<Document[]> {
    return this.http.get<Document[]>(`${this.API_URL}/documents/${trackingNumber}`);
  }

  downloadDocument(id: number, filename: string) {
    this.http.get(`${this.API_URL}/documents/download/${id}`, { responseType: 'blob' })
      .subscribe(blob => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        window.URL.revokeObjectURL(url);
      });
  }

  getDeliveryTracking(deliveryId: number): Observable<TrackingEvent[]> {
    return this.http.get<TrackingEvent[]>(`${this.API_URL}/delivery/${deliveryId}`);
  }

  getHistory(trackingNumber: string): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/${trackingNumber}`);
  }
}

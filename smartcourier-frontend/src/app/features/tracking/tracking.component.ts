import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { TrackingService } from '../../core/services/tracking.service';
import { TrackingResponse, DeliveryStatus } from '../../core/models/models';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { LucideAngularModule, Package, Truck, MapPin, CheckCircle, Clock, Download, FileText } from 'lucide-angular';

@Component({
  selector: 'app-tracking',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, LucideAngularModule],
  template: `
    <div class="min-h-screen bg-slate-50 py-12">
      <div class="max-w-4xl mx-auto px-4">
        
        <!-- Search Header -->
        <div class="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 mb-8 animate-fade-in">
          <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <h1 class="text-3xl font-bold text-secondary mb-2">Tracking #{{ trackingId }}</h1>
              <div class="flex items-center gap-2">
                <span class="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">
                  {{ trackingData?.currentStatus || 'Processing' }}
                </span>
                <span class="text-slate-400 text-sm">Estimated Delivery: Today, 6:00 PM</span>
              </div>
            </div>
            <div class="flex gap-3">
              <button mat-stroked-button class="rounded-full flex items-center gap-2">
                <lucide-icon [name]="FileText" class="w-4 h-4"></lucide-icon> Invoice
              </button>
              <button mat-raised-button color="warn" class="rounded-full flex items-center gap-2 shadow-lg shadow-primary/20"
                      *ngIf="trackingData?.currentStatus === 'DELIVERED'">
                <lucide-icon [name]="Download" class="w-4 h-4"></lucide-icon> Proof of Delivery
              </button>
            </div>
          </div>
        </div>

        <!-- Tracking Timeline -->
        <div class="bg-white rounded-3xl p-10 shadow-sm border border-slate-100 animate-slide-up">
          <h2 class="text-xl font-bold text-secondary mb-10 flex items-center gap-2">
            <lucide-icon [name]="MapPin" class="text-primary w-5 h-5"></lucide-icon> Shipment Journey
          </h2>

          <div class="relative">
            <!-- Vertical Line -->
            <div class="absolute left-6 top-2 bottom-2 w-0.5 bg-slate-100"></div>

            <div class="space-y-12">
              <div *ngFor="let event of trackingData?.events; let first = first; let last = last" class="relative pl-16">
                <!-- Icon/Dot -->
                <div class="absolute left-0 top-0 w-12 h-12 rounded-full flex items-center justify-center border-4 border-white shadow-sm transition-transform hover:scale-110"
                     [ngClass]="first ? 'bg-primary text-white scale-110' : 'bg-slate-100 text-slate-400'">
                  <lucide-icon [name]="getEventIcon(event.status)" class="w-5 h-5"></lucide-icon>
                </div>

                <!-- Content -->
                <div class="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                  <div>
                    <h4 class="font-bold text-secondary text-lg" [ngClass]="{'text-primary': first}">{{ event.status }}</h4>
                    <p class="text-slate-500 text-sm leading-relaxed max-w-md">{{ event.description }}</p>
                  </div>
                  <div class="text-left md:text-right">
                    <div class="font-semibold text-secondary text-sm">{{ (event.timestamp || event.eventTime) | date:'mediumDate' }}</div>
                    <div class="text-slate-400 text-xs">{{ (event.timestamp || event.eventTime) | date:'shortTime' }} • {{ event.location }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Details Card -->
        <div class="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8 animate-slide-up" style="animation-delay: 0.1s">
          <div class="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
            <h3 class="text-lg font-bold text-secondary mb-6 flex items-center gap-2">
              <lucide-icon [name]="Package" class="text-primary w-5 h-5"></lucide-icon> Package Details
            </h3>
            <div class="space-y-4">
              <div class="flex justify-between text-sm">
                <span class="text-slate-400">Weight</span>
                <span class="font-semibold text-secondary">2.5 kg</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-slate-400">Dimensions</span>
                <span class="font-semibold text-secondary">10 x 20 x 15 cm</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-slate-400">Shipment Type</span>
                <span class="font-semibold text-secondary">Express Delivery</span>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
            <h3 class="text-lg font-bold text-secondary mb-6 flex items-center gap-2">
              <lucide-icon [name]="MapPin" class="text-primary w-5 h-5"></lucide-icon> Receiver Information
            </h3>
            <div class="flex gap-4">
              <div class="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center shrink-0">
                <lucide-icon [name]="CheckCircle" class="text-slate-400 w-6 h-6"></lucide-icon>
              </div>
              <div>
                <h4 class="font-bold text-secondary">Rahul Sharma</h4>
                <p class="text-slate-400 text-sm mt-1">123, MG Road, Bangalore, KA 560001</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class TrackingPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private trackingService = inject(TrackingService);
  
  trackingId: string = '';
  trackingData: TrackingResponse | null = null;

  readonly Package = Package;
  readonly Truck = Truck;
  readonly MapPin = MapPin;
  readonly CheckCircle = CheckCircle;
  readonly Clock = Clock;
  readonly Download = Download;
  readonly FileText = FileText;

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.trackingId = params['id'];
      if (this.trackingId) {
        this.fetchTracking();
      }
    });
  }

  fetchTracking() {
    // Mocking for UI demonstration if service fails
    this.trackingService.getHistory(this.trackingId).subscribe({
      next: (data: TrackingResponse) => this.trackingData = data,
      error: () => this.loadMockData()
    });
  }

  loadMockData() {
    this.trackingData = {
      trackingNumber: this.trackingId,
      currentStatus: DeliveryStatus.IN_TRANSIT,
      events: [
        { id: 1, trackingNumber: this.trackingId, status: DeliveryStatus.IN_TRANSIT, location: 'Bangalore Hub', description: 'Package is currently in transit to the destination hub.', timestamp: new Date().toISOString() },
        { id: 2, trackingNumber: this.trackingId, status: DeliveryStatus.PICKED_UP, location: 'Mumbai Hub', description: 'Package picked up from sender and processed.', timestamp: new Date(Date.now() - 86400000).toISOString() },
        { id: 3, trackingNumber: this.trackingId, status: DeliveryStatus.BOOKED, location: 'Mumbai Central', description: 'Shipment information received and booked.', timestamp: new Date(Date.now() - 172800000).toISOString() }
      ]
    };
  }

  getEventIcon(status: any) {
    switch (status) {
      case DeliveryStatus.DELIVERED: return CheckCircle;
      case DeliveryStatus.PICKED_UP: return Package;
      case DeliveryStatus.OUT_FOR_DELIVERY: return Truck;
      default: return Clock;
    }
  }
}

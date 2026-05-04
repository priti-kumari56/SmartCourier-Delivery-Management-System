import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DeliveryService } from '../../core/services/delivery.service';
import { TrackingService } from '../../core/services/tracking.service';
import { Delivery, DeliveryStatus } from '../../core/models/models';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { LucideAngularModule, Truck, MapPin, Phone, Package, CheckCircle, Camera } from 'lucide-angular';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-driver-routes',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatExpansionModule, LucideAngularModule],
  template: `
    <div class="min-h-screen bg-slate-900 text-white p-6">
      <div class="max-w-md mx-auto">
        <header class="flex justify-between items-center mb-8">
          <div>
            <h1 class="text-2xl font-bold">Today's Routes</h1>
            <p class="text-slate-400 text-sm">4 Deliveries Assigned</p>
          </div>
          <div class="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
            <lucide-icon [name]="Truck" class="w-6 h-6"></lucide-icon>
          </div>
        </header>

        <div class="space-y-4">
          <mat-expansion-panel *ngFor="let d of deliveries" class="!bg-slate-800 !text-white rounded-2xl overflow-hidden border-none">
            <mat-expansion-panel-header class="!h-24">
              <mat-panel-title class="!text-white flex items-center gap-4">
                <div class="w-10 h-10 rounded-xl bg-slate-700 flex items-center justify-center">
                  <span class="text-primary font-bold">#{{ d.trackingNumber.slice(-3) || '000' }}</span>
                </div>
                <div>
                  <p class="font-bold">{{ d.receiverName }}</p>
                  <p class="text-xs text-slate-400">{{ d.receiverAddress?.city }}</p>
                </div>
              </mat-panel-title>
            </mat-expansion-panel-header>

            <div class="py-4 space-y-6">
              <div class="flex items-start gap-4">
                <lucide-icon [name]="MapPin" class="text-primary w-5 h-5 shrink-0 mt-1"></lucide-icon>
                <div>
                  <p class="text-sm font-semibold">{{ d.receiverAddress?.street }}</p>
                  <p class="text-xs text-slate-400">{{ d.receiverAddress?.city }}, {{ d.receiverAddress?.zipCode }}</p>
                </div>
              </div>

              <div class="flex gap-4">
                <button mat-flat-button color="primary" class="flex-grow rounded-xl h-12 font-bold bg-slate-700 hover:bg-slate-600 !text-white">
                  <lucide-icon [name]="Phone" class="w-4 h-4 mr-2 inline-block"></lucide-icon> Call
                </button>
                <button mat-flat-button color="primary" class="flex-grow rounded-xl h-12 font-bold bg-slate-700 hover:bg-slate-600 !text-white">
                  <lucide-icon [name]="MapPin" class="w-4 h-4 mr-2 inline-block"></lucide-icon> Nav
                </button>
              </div>

              <div class="pt-6 border-t border-slate-700">
                <p class="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Update Status</p>
                <div class="grid grid-cols-2 gap-3">
                  <button mat-raised-button color="warn" class="rounded-xl h-12 font-bold" 
                          (click)="updateStatus(d, DeliveryStatus.PICKED_UP)"
                          [disabled]="d.status === DeliveryStatus.PICKED_UP">
                    Picked Up
                  </button>
                  <button mat-raised-button color="primary" class="rounded-xl h-12 font-bold bg-blue-600"
                          (click)="updateStatus(d, DeliveryStatus.IN_TRANSIT)"
                          [disabled]="d.status === DeliveryStatus.IN_TRANSIT">
                    In Transit
                  </button>
                  <button mat-raised-button class="col-span-2 rounded-xl h-14 font-extrabold bg-emerald-600 !text-white shadow-lg shadow-emerald-900/20"
                          (click)="completeDelivery(d)">
                    <lucide-icon [name]="CheckCircle" class="w-5 h-5 mr-2 inline-block"></lucide-icon> Mark Delivered
                  </button>
                </div>
              </div>
            </div>
          </mat-expansion-panel>
        </div>

        <div *ngIf="deliveries.length === 0" class="py-20 text-center">
          <lucide-icon [name]="Package" class="w-20 h-20 text-slate-800 mx-auto mb-6"></lucide-icon>
          <p class="text-slate-500 font-bold">No deliveries for now.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    ::ng-deep .mat-expansion-panel-body { padding: 0 24px 24px !important; }
    ::ng-deep .mat-content { align-items: center; }
  `]
})
export class DriverRouteComponent implements OnInit {
  private deliveryService = inject(DeliveryService);
  private toastr = inject(ToastrService);
  
  deliveries: Delivery[] = [];
  readonly DeliveryStatus = DeliveryStatus;
  readonly Truck = Truck;
  readonly MapPin = MapPin;
  readonly Phone = Phone;
  readonly Package = Package;
  readonly CheckCircle = CheckCircle;

  ngOnInit() {
    this.loadMockData();
  }

  loadMockData() {
    this.deliveries = [
      { trackingNumber: 'PX823412', receiverName: 'Amit Patel', status: DeliveryStatus.BOOKED, createdAt: new Date().toISOString(), customerId: 1, senderName: 'Rahul', senderAddress: {} as any, receiverAddress: { street: '123 MG Road', city: 'Bangalore', zipCode: '560001' } as any, packageDetails: {} as any } as any,
      { trackingNumber: 'PX823415', receiverName: 'Sanya Mirza', status: DeliveryStatus.PICKED_UP, createdAt: new Date().toISOString(), customerId: 1, senderName: 'Rahul', senderAddress: {} as any, receiverAddress: { street: '456 Park Lane', city: 'Mumbai', zipCode: '400001' } as any, packageDetails: {} as any } as any,
    ];
  }

  updateStatus(delivery: Delivery, status: DeliveryStatus) {
    this.deliveryService.updateStatus(delivery.id!, status).subscribe({
      next: () => {
        delivery.status = status;
        this.toastr.success(`Status updated to ${status}`);
      },
      error: () => {
        // Fallback for demo
        delivery.status = status;
        this.toastr.success(`Status updated to ${status}`);
      }
    });
  }

  completeDelivery(delivery: Delivery) {
    this.toastr.info('Opening Proof of Delivery...');
    // Logic for signature and upload
  }
}

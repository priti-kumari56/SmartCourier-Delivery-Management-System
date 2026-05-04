import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { LucideAngularModule, Search, Package, MapPin, Calendar, Clock, AlertCircle, Loader2 } from 'lucide-angular';
import { AuthService } from '../../core/services/auth.service';
import { ModalService } from '../../core/services/modal.service';
import { DeliveryService } from '../../core/services/delivery.service';
import { AdminService } from '../../core/services/admin.service';
import { TrackingService } from '../../core/services/tracking.service';

@Component({
  selector: 'app-track',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="min-h-screen bg-slate-50 dark:bg-slate-950 pt-12 pb-24 transition-colors duration-300">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <!-- Header -->
        <div class="text-center mb-12">
          <h1 class="text-4xl font-extrabold text-secondary dark:text-white mb-4">Track Your <span class="text-primary">Shipment</span></h1>
          <p class="text-slate-500 dark:text-slate-400">Enter your AWB or Tracking Number to get real-time updates on your parcel's journey.</p>
        </div>

        <!-- Search Card -->
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-8 shadow-xl shadow-slate-200/60 dark:shadow-none border border-slate-100 dark:border-slate-800 mb-8 animate-in fade-in slide-in-from-top-4 duration-500">
          <div class="flex flex-col md:flex-row gap-4">
            <div class="relative flex-grow">
              <input type="text" 
                     [(ngModel)]="trackingId" 
                     (keyup.enter)="handleTrack()"
                     placeholder="Enter Tracking Number (e.g. PX12345678)"
                     class="w-full px-4 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium text-secondary dark:text-white">
            </div>
            <button (click)="handleTrack()" 
                    [disabled]="isLoading()"
                    class="bg-primary text-white font-bold px-10 py-4 rounded-2xl hover:bg-primary/90 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed">
              <lucide-icon *ngIf="isLoading()" [name]="Loader2" class="w-5 h-5 animate-spin"></lucide-icon>
              {{ isLoading() ? 'Tracking...' : 'Track Now' }}
            </button>
          </div>
          <!-- Ownership Error Message -->
          <div *ngIf="ownershipError()" class="text-red-500 text-sm mt-2 animate-in fade-in slide-in-from-top-1 duration-300">
            {{ ownershipError() }}
          </div>
        </div>

        <!-- Error Message -->
        <div *ngIf="error()" class="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 text-red-600 dark:text-red-400 p-6 rounded-2xl flex items-center gap-4 mb-8 animate-in fade-in slide-in-from-left-4 duration-300">
          <div class="bg-red-100 dark:bg-red-800/40 p-2 rounded-lg">
            <lucide-icon [name]="AlertCircle" class="w-6 h-6"></lucide-icon>
          </div>
          <div>
            <p class="font-bold">Tracking failed</p>
            <p class="text-sm opacity-80">{{ error() }}</p>
          </div>
        </div>

        <!-- Result Section -->
        <div *ngIf="trackingResult()" class="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <!-- Main Info Card -->
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-8 shadow-lg border border-slate-100 dark:border-slate-800">
            <div class="flex flex-wrap justify-between items-start gap-6 mb-8">
              <div>
                <span class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-1">Tracking ID</span>
                <h2 class="text-2xl font-bold text-secondary dark:text-white">{{ trackingResult()!.trackingNumber }}</h2>
              </div>
              <div [class]="getStatusClass(trackingResult()!.status)" class="px-4 py-2 rounded-full text-sm font-bold border">
                {{ trackingResult()!.status }}
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pt-8 border-t border-slate-50 dark:border-slate-800">
              <div class="flex gap-4">
                <div class="w-10 h-10 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400 dark:text-slate-500">
                  <lucide-icon [name]="MapPin" class="w-5 h-5"></lucide-icon>
                </div>
                <div>
                  <span class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">From</span>
                  <p class="font-bold text-secondary dark:text-slate-200 text-sm">
                    {{ trackingResult()!.senderAddress?.city || 'N/A' }}, {{ trackingResult()!.senderAddress?.country || 'N/A' }}
                  </p>
                </div>
              </div>
              <div class="flex gap-4">
                <div class="w-10 h-10 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400 dark:text-slate-500">
                  <lucide-icon [name]="MapPin" class="w-5 h-5"></lucide-icon>
                </div>
                <div>
                  <span class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">To</span>
                  <p class="font-bold text-secondary dark:text-slate-200 text-sm">
                    {{ trackingResult()!.receiverAddress?.city || 'N/A' }}, {{ trackingResult()!.receiverAddress?.country || 'N/A' }}
                  </p>
                </div>
              </div>
              <div class="flex gap-4">
                <div class="w-10 h-10 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400 dark:text-slate-500">
                  <lucide-icon [name]="Calendar" class="w-5 h-5"></lucide-icon>
                </div>
                <div>
                  <span class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Est. Delivery</span>
                  <p class="font-bold text-secondary dark:text-slate-200 text-sm">{{ getEstimatedDelivery(trackingResult()!.createdAt) }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Timeline Card -->
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-8 shadow-lg border border-slate-100 dark:border-slate-800">
            <h3 class="text-xl font-bold text-secondary dark:text-white mb-8">Tracking History</h3>
            <div class="relative space-y-8 before:absolute before:left-[19px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100 dark:before:bg-slate-800">
              <div *ngFor="let event of trackingResult()!.trackingEvents; let first = first" class="relative pl-12">
                <div [class]="'absolute left-0 top-1.5 w-10 h-10 rounded-full border-4 border-white dark:border-slate-900 flex items-center justify-center z-10 ' + 
                            (first ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-slate-200 dark:bg-slate-800 text-slate-400')">
                  <lucide-icon [name]="first ? Package : Clock" class="w-4 h-4"></lucide-icon>
                </div>
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-2">
                  <div>
                    <div class="flex items-center gap-2 mb-1">
                      <p [class]="'font-bold ' + (first ? 'text-primary' : 'text-secondary dark:text-slate-200')">{{ event.status }}</p>
                      <span [class]="getStatusClass(event.status)" class="px-2 py-0.5 rounded text-[10px] font-bold uppercase">{{ event.status }}</span>
                    </div>
                    <p class="text-sm text-slate-500 dark:text-slate-400 font-medium">{{ event.location }}</p>
                  </div>
                  <div class="text-xs font-medium text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-800 px-2 py-1 rounded-lg">
                    {{ (event.timestamp || event.eventTime) | date:'MMM d, y, h:mm a' }}
                  </div>
                </div>
                <p class="text-xs text-slate-600 dark:text-slate-400 mt-2 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700">{{ event.description || event.note }}</p>
              </div>
              <div *ngIf="!trackingResult()?.trackingEvents?.length" class="text-center py-8 text-slate-400 italic">
                No tracking history available yet
              </div>
            </div>
          </div>
        </div>

        <!-- Initial Placeholder -->
        <div *ngIf="!trackingResult() && !isLoading() && !error()" class="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border-2 border-dashed border-slate-100 dark:border-slate-800">
          <lucide-icon [name]="Package" class="w-16 h-16 text-slate-200 dark:text-slate-700 mx-auto mb-4"></lucide-icon>
          <p class="text-slate-400 dark:text-slate-500 font-medium">Results will appear here after search</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class TrackComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private deliveryService = inject(DeliveryService);
  private adminService = inject(AdminService);
  private trackingService = inject(TrackingService);
  private authService = inject(AuthService);
  private modalService = inject(ModalService);

  trackingId = '';
  isLoading = signal(false);
  error = signal<string | null>(null);
  ownershipError = signal<string | null>(null);
  trackingResult = signal<any | null>(null);

  readonly Search = Search;
  readonly Package = Package;
  readonly MapPin = MapPin;
  readonly Calendar = Calendar;
  readonly Clock = Clock;
  readonly AlertCircle = AlertCircle;
  readonly Loader2 = Loader2;

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['q']) {
        this.trackingId = params['q'];
        this.handleTrack();
      }
    });
  }

  handleTrack() {
    if (!this.trackingId.trim()) return;

    if (!this.authService.isLoggedIn()) {
      this.modalService.openLoginModal();
      return;
    }

    this.isLoading.set(true);
    this.error.set(null);
    this.ownershipError.set(null);
    this.trackingResult.set(null);

    const role = this.authService.getRole();
    
    if (role === 'ADMIN') {
      this.adminService.feignTrack(this.trackingId).subscribe({
        next: (events: any[]) => {
          if (events && events.length > 0) {
            const deliveryId = events[0].deliveryId;
            this.adminService.feignDeliveryById(deliveryId).subscribe({
              next: (delivery: any) => {
                const finalResult = {
                  ...delivery,
                  trackingEvents: events
                };
                this.finalizeTracking(finalResult);
              },
              error: () => {
                this.error.set('Could not fetch delivery details.');
                this.isLoading.set(false);
              }
            });
          } else {
            this.error.set('No tracking events found for this ID.');
            this.isLoading.set(false);
          }
        },
        error: () => {
          this.error.set('Tracking number not found or server error. Please check and try again.');
          this.isLoading.set(false);
        }
      });
    } else if (role === 'CUSTOMER') {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const customerId = user.id;

      if (!customerId) {
        this.error.set('User session invalid. Please login again.');
        this.isLoading.set(false);
        return;
      }

      this.deliveryService.getDeliveriesByCustomer(customerId).subscribe({
        next: (deliveries) => {
          const isOwned = deliveries.some(d => d.trackingNumber === this.trackingId.trim());
          
          if (isOwned) {
            this.deliveryService.trackByNumber(this.trackingId).subscribe({
              next: (res: any) => {
                this.finalizeTracking(res);
              },
              error: (err: any) => {
                this.error.set('Tracking number not found or server error. Please check and try again.');
                this.isLoading.set(false);
              }
            });
          } else {
            this.ownershipError.set('You can only track your own shipments. Please check the tracking number from My Deliveries section.');
            this.isLoading.set(false);
          }
        },
        error: () => {
          this.error.set('Could not validate ownership. Please try again.');
          this.isLoading.set(false);
        }
      });
    } else {
      this.isLoading.set(false);
    }
  }

  private finalizeTracking(finalResult: any) {
    // Fetch additional tracking events
    this.trackingService.getTracking(this.trackingId).subscribe({
      next: (events) => {
        const history = finalResult.trackingHistory || [];
        const combinedEvents = [...(finalResult.trackingEvents || []), ...history, ...events];
        
        // Filter unique events and sort by time desc
        const uniqueEvents = this.getUniqueEvents(combinedEvents);
        
        finalResult.trackingEvents = uniqueEvents.sort((a: any, b: any) => {
          const timeA = new Date(a.timestamp || a.eventTime || 0).getTime();
          const timeB = new Date(b.timestamp || b.eventTime || 0).getTime();
          return timeB - timeA;
        });
        
        this.trackingResult.set(finalResult);
        this.isLoading.set(false);
      },
      error: () => {
        this.trackingResult.set(finalResult);
        this.isLoading.set(false);
      }
    });
  }

  private getUniqueEvents(events: any[]): any[] {
    const seen = new Set();
    return events.filter(e => {
      const key = `${e.status}-${e.location}-${e.timestamp || e.eventTime}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  getEstimatedDelivery(createdAt: string): string {
    if (!createdAt) return 'N/A';
    const date = new Date(createdAt);
    date.setDate(date.getDate() + 5);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  getStatusClass(status: string) {
    switch (status) {
      case 'DRAFT': return 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700';
      case 'BOOKED': return 'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800';
      case 'PICKED_UP': return 'bg-purple-50 text-purple-600 border-purple-200 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800';
      case 'IN_TRANSIT': return 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800';
      case 'OUT_FOR_DELIVERY': return 'bg-orange-50 text-orange-600 border-orange-200 dark:bg-orange-900/20 dark:text-orange-400 dark:border-orange-800';
      case 'DELIVERED': return 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800';
      case 'DELAYED': return 'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-900/20 dark:text-rose-400 dark:border-rose-800';
      case 'FAILED': return 'bg-red-50 text-red-600 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800';
      case 'RETURNED': return 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700';
      default: return 'bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-500 dark:border-slate-700';
    }
  }
}

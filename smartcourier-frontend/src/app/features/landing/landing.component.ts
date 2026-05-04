import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { ModalService } from '../../core/services/modal.service';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { LucideAngularModule, Search, Truck, ShieldCheck, Clock, Globe, Zap, Award, TrendingUp, BarChart, Loader2 } from 'lucide-angular';
import { DeliveryService } from '../../core/services/delivery.service';
import { signal } from '@angular/core';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatTabsModule, MatFormFieldModule, MatInputModule, LucideAngularModule],
  template: `
    <div class="relative min-h-[90vh] bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
      <!-- Hero Section -->
      <div class="absolute inset-0 z-0">
        <img src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=2000" 
             alt="Logistics Background" 
             class="w-full h-full object-cover brightness-[0.4] dark:brightness-[0.2]">
      </div>

      <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-32">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <!-- Text Content -->
          <div class="animate-fade-in">
            <h1 class="text-5xl md:text-7xl font-extrabold text-white leading-tight mb-6">
              Precision Logistics for the <span class="text-primary">Digital Age</span>
            </h1>
            <p class="text-xl text-slate-300 dark:text-slate-400 mb-8 max-w-lg leading-relaxed">
              Experience seamless deliveries with India's most advanced logistics network. Smart, secure, and always on time.
            </p>
            <div class="flex flex-wrap gap-4 text-white/80 text-sm font-medium">
              <span class="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full border border-white/20">
                <lucide-icon [name]="Icons.Truck" class="w-4 h-4"></lucide-icon> Express Parcel
              </span>
              <span class="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full border border-white/20">
                <lucide-icon [name]="Icons.Globe" class="w-4 h-4"></lucide-icon> International
              </span>
              <span class="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full border border-white/20">
                <lucide-icon [name]="Icons.Clock" class="w-4 h-4"></lucide-icon> Same-Day Delivery
              </span>
            </div>
          </div>

          <!-- Tracking Card -->
          <div class="animate-slide-up">
            <div class="glass-card rounded-2xl p-8 shadow-2xl">
              <mat-tab-group animationDuration="200ms" color="warn">
                <mat-tab label="Track Order">
                  <div class="pt-8">
                    <h3 class="text-2xl font-bold text-secondary dark:text-white mb-2">Track your shipment</h3>
                    <p class="text-slate-500 dark:text-slate-400 mb-6 text-sm">Enter your AWB or Order ID to get real-time updates.</p>
                    
                    <div class="flex flex-col gap-4">
                      <mat-form-field appearance="outline" class="w-full dark:text-white" color="warn">
                        <mat-label>Tracking Number</mat-label>
                        <input matInput placeholder="e.g. PX12345678" [(ngModel)]="trackingId" class="dark:text-white">
                        <lucide-icon [name]="Icons.Search" matSuffix class="w-5 h-5 text-slate-400 mr-2"></lucide-icon>
                      </mat-form-field>
                      
                      <button mat-raised-button color="warn" class="h-14 text-lg font-bold rounded-xl shadow-lg shadow-primary/20 transition-all hover:scale-[1.02]"
                              (click)="track()"
                              [disabled]="isLoading()">
                        <lucide-icon *ngIf="isLoading()" [name]="Icons.Loader2" class="w-5 h-5 animate-spin mr-2 inline-block"></lucide-icon>
                        {{ isLoading() ? 'Verifying...' : 'Track Now' }}
                      </button>
                      
                      <!-- Ownership Error Message -->
                      <div *ngIf="ownershipError()" class="text-red-500 text-sm mt-2 animate-in fade-in slide-in-from-top-1 duration-300">
                        {{ ownershipError() }}
                      </div>
                    </div>
                    
                    <div class="mt-8 pt-8 border-t border-slate-100 dark:border-slate-700 grid grid-cols-2 gap-4">
                      <div class="flex flex-col">
                        <span class="text-2xl font-bold text-secondary dark:text-white">4 Bn+</span>
                        <span class="text-xs text-slate-400 uppercase tracking-wider font-semibold">Parcels Shipped</span>
                      </div>
                      <div class="flex flex-col">
                        <span class="text-2xl font-bold text-secondary dark:text-white">99.5%</span>
                        <span class="text-xs text-slate-400 uppercase tracking-wider font-semibold">Service Efficiency</span>
                      </div>
                    </div>
                  </div>
                </mat-tab>
                <mat-tab label="Ship Order">
                  <div class="pt-8 text-center py-12">
                    <lucide-icon [name]="Icons.Truck" class="w-16 h-16 text-primary/20 mx-auto mb-4"></lucide-icon>
                    <h3 class="text-2xl font-bold text-secondary dark:text-white mb-2">Ready to ship?</h3>
                    <p class="text-slate-500 dark:text-slate-400 mb-8">Get instant quotes and book your pickup in minutes.</p>
                    <button mat-raised-button color="warn" class="px-10 py-3 rounded-full text-lg font-bold transition-all hover:scale-[1.02]"
                            (click)="shipNow()">
                      Start Shipping
                    </button>
                  </div>
                </mat-tab>
              </mat-tab-group>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Solutions Section -->
    <section class="py-24 bg-white dark:bg-slate-900 transition-colors duration-300">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <h2 class="text-4xl font-extrabold text-secondary dark:text-white mb-4">Solutions for every scale</h2>
          <p class="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">From individual sellers to global enterprises, ParcelX provides the infrastructure for your success.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div class="p-8 rounded-3xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors border border-slate-100 dark:border-slate-700 group">
            <div class="w-14 h-14 bg-white dark:bg-slate-900 rounded-2xl flex items-center justify-center shadow-sm mb-6 group-hover:scale-110 transition-transform">
              <lucide-icon [name]="Icons.Search" class="text-primary w-7 h-7"></lucide-icon>
            </div>
            <h3 class="text-xl font-bold mb-4 dark:text-white">D2C Brands</h3>
            <p class="text-slate-500 dark:text-slate-400 leading-relaxed">Integrated logistics built for Express Parcel, Cross Border, and Warehousing.</p>
            <button (click)="shipNow()" class="inline-flex items-center gap-2 text-primary font-bold mt-6 hover:gap-3 transition-all">Know More <lucide-icon [name]="Icons.Globe" class="w-4 h-4"></lucide-icon></button>
          </div>

          <div class="p-8 rounded-3xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors border border-slate-100 dark:border-slate-700 group">
            <div class="w-14 h-14 bg-white dark:bg-slate-900 rounded-2xl flex items-center justify-center shadow-sm mb-6 group-hover:scale-110 transition-transform">
              <lucide-icon [name]="Icons.Truck" class="text-primary w-7 h-7"></lucide-icon>
            </div>
            <h3 class="text-xl font-bold mb-4 dark:text-white">Personal Courier</h3>
            <p class="text-slate-500 dark:text-slate-400 leading-relaxed">Doorstep pickup and real-time tracking for your personal shipping needs.</p>
            <button (click)="shipNow()" class="inline-flex items-center gap-2 text-primary font-bold mt-6 hover:gap-3 transition-all">Know More <lucide-icon [name]="Icons.Globe" class="w-4 h-4"></lucide-icon></button>
          </div>

          <div class="p-8 rounded-3xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors border border-slate-100 dark:border-slate-700 group">
            <div class="w-14 h-14 bg-white dark:bg-slate-900 rounded-2xl flex items-center justify-center shadow-sm mb-6 group-hover:scale-110 transition-transform">
              <lucide-icon [name]="Icons.ShieldCheck" class="text-primary w-7 h-7"></lucide-icon>
            </div>
            <h3 class="text-xl font-bold mb-4 dark:text-white">B2B Enterprises</h3>
            <p class="text-slate-500 dark:text-slate-400 leading-relaxed">Customized solutions to serve your factory to retailer supply chain end-to-end.</p>
            <button (click)="shipNow()" class="inline-flex items-center gap-2 text-primary font-bold mt-6 hover:gap-3 transition-all">Know More <lucide-icon [name]="Icons.Globe" class="w-4 h-4"></lucide-icon></button>
          </div>
        </div>
      </div>
    </section>

    <!-- Why Choose Us -->
    <section class="py-24 bg-slate-900 dark:bg-slate-950 text-white overflow-hidden relative transition-colors duration-300">
      <div class="absolute top-0 right-0 w-1/3 h-full bg-primary/5 blur-[120px] rounded-full -translate-y-1/2"></div>
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <span class="text-primary font-bold tracking-widest uppercase text-sm mb-4 block">The ParcelX Advantage</span>
            <h2 class="text-4xl md:text-5xl font-extrabold mb-8 leading-tight">Why the world trusts us with their <span class="text-primary">shipments</span></h2>
            
            <div class="space-y-6">
              <div class="flex gap-4">
                <div class="flex-shrink-0 w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center border border-white/20">
                  <lucide-icon [name]="Icons.Zap" class="text-primary w-6 h-6"></lucide-icon>
                </div>
                <div>
                  <h4 class="text-lg font-bold mb-1">Lightning Fast Delivery</h4>
                  <p class="text-slate-400 text-sm">Our optimized routing engine ensures your parcels reach their destination 30% faster than industry standards.</p>
                </div>
              </div>
              <div class="flex gap-4">
                <div class="flex-shrink-0 w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center border border-white/20">
                  <lucide-icon [name]="Icons.ShieldCheck" class="text-primary w-6 h-6"></lucide-icon>
                </div>
                <div>
                  <h4 class="text-lg font-bold mb-1">End-to-End Security</h4>
                  <p class="text-slate-400 text-sm">Real-time GPS tracking and tamper-proof packaging guarantee the safety of every single package.</p>
                </div>
              </div>
              <div class="flex gap-4">
                <div class="flex-shrink-0 w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center border border-white/20">
                  <lucide-icon [name]="Icons.Award" class="text-primary w-6 h-6"></lucide-icon>
                </div>
                <div>
                  <h4 class="text-lg font-bold mb-1">Award-Winning Support</h4>
                  <p class="text-slate-400 text-sm">Our customer success team is available 24/7 to resolve any logistics challenges you face.</p>
                </div>
              </div>
            </div>
          </div>
          
          <div class="relative">
            <div class="aspect-square rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
              <img src="https://images.unsplash.com/photo-1570126688035-1e6adbd61053?auto=format&fit=crop&q=80&w=1000" alt="Tech" class="w-full h-full object-cover">
            </div>
            <div class="absolute -bottom-6 -left-6 bg-white p-6 rounded-2xl shadow-xl animate-bounce-slow">
              <div class="flex items-center gap-4">
                <div class="bg-green-100 p-2 rounded-lg text-green-600">
                  <lucide-icon [name]="Icons.TrendingUp" class="w-6 h-6"></lucide-icon>
                </div>
                <div>
                  <div class="text-slate-400 text-xs font-bold uppercase">Efficiency</div>
                  <div class="text-slate-900 text-xl font-bold">99.9% Up</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Global Network -->
    <section class="py-24 bg-gray-50 dark:bg-slate-950 transition-colors duration-300">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 class="text-4xl font-extrabold text-secondary dark:text-white mb-16">Global Reach, <span class="text-primary">Local Presence</span></h2>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div class="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
            <div class="text-4xl font-extrabold text-primary mb-2">220+</div>
            <div class="text-slate-500 dark:text-slate-400 font-medium">Countries Covered</div>
          </div>
          <div class="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
            <div class="text-4xl font-extrabold text-primary mb-2">15,000+</div>
            <div class="text-slate-500 dark:text-slate-400 font-medium">Pincodes in India</div>
          </div>
          <div class="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
            <div class="text-4xl font-extrabold text-primary mb-2">5,000+</div>
            <div class="text-slate-500 dark:text-slate-400 font-medium">Logistics Partners</div>
          </div>
          <div class="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
            <div class="text-4xl font-extrabold text-primary mb-2">1M+</div>
            <div class="text-slate-500 dark:text-slate-400 font-medium">Daily Shipments</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Shipping Process -->
    <section class="py-24 bg-white dark:bg-slate-900 transition-colors duration-300">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <h2 class="text-4xl font-extrabold text-secondary dark:text-white mb-4">How it works</h2>
          <p class="text-slate-500 dark:text-slate-400">Shipping simplified into three easy steps.</p>
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
          <div class="absolute top-1/2 left-0 w-full h-0.5 bg-slate-100 dark:bg-slate-800 -translate-y-1/2 hidden md:block"></div>
          
          <div class="relative z-10 text-center">
            <div class="w-16 h-16 bg-red-600 text-white rounded-full flex items-center justify-center mx-auto mb-6 text-xl font-bold border-4 border-white dark:border-slate-900 shadow-xl">1</div>
            <h3 class="text-xl font-bold mb-2 dark:text-white">Book Online</h3>
            <p class="text-slate-500 dark:text-slate-400 text-sm">Enter details, choose service, and get instant quote.</p>
          </div>
          <div class="relative z-10 text-center">
            <div class="w-16 h-16 bg-red-600 text-white rounded-full flex items-center justify-center mx-auto mb-6 text-xl font-bold border-4 border-white dark:border-slate-900 shadow-xl">2</div>
            <h3 class="text-xl font-bold mb-2 dark:text-white">Handover</h3>
            <p class="text-slate-500 dark:text-slate-400 text-sm">Our agent picks up the parcel from your doorstep.</p>
          </div>
          <div class="relative z-10 text-center">
            <div class="w-16 h-16 bg-red-600 text-white rounded-full flex items-center justify-center mx-auto mb-6 text-xl font-bold border-4 border-white dark:border-slate-900 shadow-xl">3</div>
            <h3 class="text-xl font-bold mb-2 dark:text-white">Delivered</h3>
            <p class="text-slate-500 dark:text-slate-400 text-sm">Real-time tracking until it reaches the receiver.</p>
          </div>
        </div>
      </div>
    </section>
  `
})
export class LandingPageComponent {
  router = inject(Router);
  authService = inject(AuthService);
  modalService = inject(ModalService);

  deliveryService = inject(DeliveryService);

  trackingId: string = '';
  ownershipError = signal<string | null>(null);
  isLoading = signal(false);

  readonly Icons = {
    Search, Truck, ShieldCheck, Clock, Globe, Zap, Award, TrendingUp, BarChart, Loader2
  };

  track() {
    if (!this.trackingId.trim()) return;

    if (!this.authService.isLoggedIn()) {
      this.modalService.openLoginModal();
      return;
    }

    const role = this.authService.getRole();
    this.ownershipError.set(null);

    if (role === 'CUSTOMER') {
      this.isLoading.set(true);
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const customerId = user.id;

      if (!customerId) {
        this.isLoading.set(false);
        this.router.navigate(['/login']);
        return;
      }

      this.deliveryService.getDeliveriesByCustomer(customerId).subscribe({
        next: (deliveries) => {
          const isOwned = deliveries.some(d => d.trackingNumber === this.trackingId.trim());
          this.isLoading.set(false);
          
          if (isOwned) {
            this.router.navigate(['/track'], { queryParams: { q: this.trackingId.trim() } });
          } else {
            this.ownershipError.set('You can only track your own shipments. Please check the tracking number from My Deliveries section.');
          }
        },
        error: () => {
          this.isLoading.set(false);
          // If error, fall back to navigating and let track page handle it, or show error?
          // The prompt says "Do NOT call track API", and landing page button must follow same rules.
          this.ownershipError.set('Could not validate ownership. Please try again.');
        }
      });
    } else {
      // ADMIN or other roles proceed normally
      this.router.navigate(['/track'], { queryParams: { q: this.trackingId.trim() } });
    }
  }

  shipNow() {
    if (!this.authService.isLoggedIn()) {
      this.modalService.openLoginModal();
      return;
    }
    const role = this.authService.getRole();
    const dashboardLink = role === 'ADMIN' ? '/dashboard/admin' : '/dashboard/customer';
    this.router.navigate([dashboardLink], { queryParams: { section: 'create-delivery' } });
  }
}

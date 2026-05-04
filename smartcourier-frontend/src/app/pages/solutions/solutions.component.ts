import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LucideAngularModule, Rocket, User, Building2, CheckCircle2, ArrowRight } from 'lucide-angular';
import { AuthService } from '../../core/services/auth.service';
import { ModalService } from '../../core/services/modal.service';

@Component({
  selector: 'app-solutions',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <!-- Hero Section -->
      <section class="py-24 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 transition-colors duration-300">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 class="text-4xl md:text-6xl font-extrabold text-secondary dark:text-white mb-6">
            Solutions for Every <span class="text-primary">Scale</span>
          </h1>
          <p class="text-xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            From individual sellers to global enterprises, ParcelX provides the infrastructure and technology for your success.
          </p>
        </div>
      </section>

      <!-- Solution Cards -->
      <section class="py-24">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
            <!-- D2C Brands -->
            <div class="bg-white dark:bg-slate-900 rounded-3xl p-10 shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col group hover:shadow-xl dark:hover:shadow-slate-950/50 transition-all duration-300">
              <div class="w-16 h-16 bg-red-50 dark:bg-red-900/20 text-primary rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                <lucide-icon [name]="Rocket" class="w-8 h-8"></lucide-icon>
              </div>
              <h2 class="text-2xl font-bold text-secondary dark:text-white mb-4">D2C Brands</h2>
              <p class="text-slate-500 dark:text-slate-400 mb-8 flex-grow leading-relaxed">
                Integrated logistics for Express Parcel, Cross Border, and Warehousing. Focus on your product while we handle the fulfillment.
              </p>
              <ul class="space-y-4 mb-10">
                <li *ngFor="let feat of d2cFeatures" class="flex items-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-300">
                  <lucide-icon [name]="CheckCircle2" class="w-4 h-4 text-green-500"></lucide-icon>
                  {{ feat }}
                </li>
              </ul>
              <button (click)="handleGetStarted()" 
                      class="w-full py-4 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all flex items-center justify-center gap-2">
                Get Started <lucide-icon [name]="ArrowRight" class="w-4 h-4"></lucide-icon>
              </button>
            </div>

            <!-- Personal Courier -->
            <div class="bg-white dark:bg-slate-900 rounded-3xl p-10 shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col group hover:shadow-xl dark:hover:shadow-slate-950/50 transition-all duration-300">
              <div class="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                <lucide-icon [name]="User" class="w-8 h-8"></lucide-icon>
              </div>
              <h2 class="text-2xl font-bold text-secondary dark:text-white mb-4">Personal Courier</h2>
              <p class="text-slate-500 dark:text-slate-400 mb-8 flex-grow leading-relaxed">
                Doorstep pickup and real-time tracking for personal shipping needs. Simple, fast, and secure.
              </p>
              <ul class="space-y-4 mb-10">
                <li *ngFor="let feat of personalFeatures" class="flex items-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-300">
                  <lucide-icon [name]="CheckCircle2" class="w-4 h-4 text-green-500"></lucide-icon>
                  {{ feat }}
                </li>
              </ul>
              <button (click)="handleGetStarted()" 
                      class="w-full py-4 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all flex items-center justify-center gap-2">
                Get Started <lucide-icon [name]="ArrowRight" class="w-4 h-4"></lucide-icon>
              </button>
            </div>

            <!-- B2B Enterprises -->
            <div class="bg-white dark:bg-slate-900 rounded-3xl p-10 shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col group hover:shadow-xl dark:hover:shadow-slate-950/50 transition-all duration-300">
              <div class="w-16 h-16 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                <lucide-icon [name]="Building2" class="w-8 h-8"></lucide-icon>
              </div>
              <h2 class="text-2xl font-bold text-secondary dark:text-white mb-4">B2B Enterprises</h2>
              <p class="text-slate-500 dark:text-slate-400 mb-8 flex-grow leading-relaxed">
                Customized supply chain solutions from factory to retailer end-to-end. Scale your business with our expertise.
              </p>
              <ul class="space-y-4 mb-10">
                <li *ngFor="let feat of b2bFeatures" class="flex items-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-300">
                  <lucide-icon [name]="CheckCircle2" class="w-4 h-4 text-green-500"></lucide-icon>
                  {{ feat }}
                </li>
              </ul>
              <button (click)="handleGetStarted()" 
                      class="w-full py-4 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all flex items-center justify-center gap-2">
                Get Started <lucide-icon [name]="ArrowRight" class="w-4 h-4"></lucide-icon>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Stats Section -->
      <section class="py-24 bg-secondary dark:bg-slate-950 text-white relative overflow-hidden transition-colors duration-300">
        <div class="absolute inset-0 bg-primary/5 opacity-50"></div>
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div class="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div class="text-center">
              <div class="text-4xl md:text-5xl font-extrabold text-primary mb-2">4 Bn+</div>
              <div class="text-slate-400 font-medium uppercase tracking-wider text-sm">Parcels Shipped</div>
            </div>
            <div class="text-center">
              <div class="text-4xl md:text-5xl font-extrabold text-primary mb-2">99.5%</div>
              <div class="text-slate-400 font-medium uppercase tracking-wider text-sm">Efficiency</div>
            </div>
            <div class="text-center">
              <div class="text-4xl md:text-5xl font-extrabold text-primary mb-2">200+</div>
              <div class="text-slate-400 font-medium uppercase tracking-wider text-sm">Cities Covered</div>
            </div>
            <div class="text-center">
              <div class="text-4xl md:text-5xl font-extrabold text-primary mb-2">24/7</div>
              <div class="text-slate-400 font-medium uppercase tracking-wider text-sm">Expert Support</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class SolutionsComponent {
  authService = inject(AuthService);
  modalService = inject(ModalService);
  router = inject(Router);

  readonly Rocket = Rocket;
  readonly User = User;
  readonly Building2 = Building2;
  readonly CheckCircle2 = CheckCircle2;
  readonly ArrowRight = ArrowRight;

  d2cFeatures = ['Express delivery', 'Returns management', 'COD handling', 'Real-time analytics'];
  personalFeatures = ['Door to door pickup', 'Live tracking', 'Affordable rates', 'Secure packaging'];
  b2bFeatures = ['Bulk shipment', 'Dedicated manager', 'Custom SLA', 'ERP/API integration'];

  handleGetStarted() {
    if (!this.authService.isLoggedIn()) {
      this.modalService.openLoginModal();
    } else {
      const role = this.authService.getRole();
      if (role === 'ADMIN') {
        this.router.navigate(['/dashboard/admin']);
      } else {
        this.router.navigate(['/dashboard/customer'], { queryParams: { section: 'create-delivery' } });
      }
    }
  }
}

import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { LucideAngularModule, Truck, Clock, Globe, ShieldCheck, Package, ArrowRight, CheckCircle2, Zap, User, ClipboardList } from 'lucide-angular';
import { AuthService } from '../../core/services/auth.service';
import { ModalService } from '../../core/services/modal.service';

interface ServiceContent {
  id: string;
  name: string;
  icon: any;
  description: string;
  image: string;
  features: { title: string; desc: string; icon: any }[];
  howItWorks: { step: string; title: string; desc: string }[];
  benefits: { title: string; desc: string }[];
}

@Component({
  selector: 'app-service-detail',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="min-h-screen bg-white dark:bg-slate-900 transition-colors duration-300" *ngIf="service()">
      <!-- Hero Section -->
      <section class="relative py-24 bg-slate-900 dark:bg-slate-950 text-white overflow-hidden transition-colors duration-300">
        <div class="absolute inset-0 opacity-10">
          <div class="absolute top-0 right-0 w-96 h-96 bg-primary blur-[120px] rounded-full translate-x-1/2 -translate-y-1/2"></div>
          <div class="absolute bottom-0 left-0 w-96 h-96 bg-blue-500 blur-[120px] rounded-full -translate-x-1/2 translate-y-1/2"></div>
        </div>

        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div class="inline-flex items-center justify-center p-4 bg-primary/20 rounded-2xl mb-8 border border-primary/30">
            <lucide-icon [name]="service()!.icon" class="w-12 h-12 text-primary"></lucide-icon>
          </div>
          <h1 class="text-4xl md:text-6xl font-extrabold mb-6">{{ service()!.name }}</h1>
          <p class="text-xl text-slate-300 dark:text-slate-400 max-w-3xl mx-auto leading-relaxed">
            {{ service()!.description }}
          </p>
        </div>
      </section>

      <!-- Key Features -->
      <section class="py-24 bg-slate-50 dark:bg-slate-900/50 transition-colors duration-300">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="text-center mb-16">
            <h2 class="text-3xl font-bold text-secondary dark:text-white mb-4">Key Features</h2>
            <div class="w-20 h-1.5 bg-primary mx-auto rounded-full"></div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div *ngFor="let feature of service()!.features" class="bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-xl dark:hover:shadow-slate-950/50 transition-all hover:-translate-y-1 group">
              <div class="w-12 h-12 bg-slate-50 dark:bg-slate-900 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                <lucide-icon [name]="feature.icon" class="w-6 h-6"></lucide-icon>
              </div>
              <h3 class="text-lg font-bold text-secondary dark:text-white mb-3">{{ feature.title }}</h3>
              <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{{ feature.desc }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- How It Works -->
      <section class="py-24 bg-white dark:bg-slate-900 transition-colors duration-300">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="text-center mb-16">
            <h2 class="text-3xl font-bold text-secondary dark:text-white mb-4">How it works</h2>
            <p class="text-slate-500 dark:text-slate-400">Shipping simplified into three easy steps.</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            <div class="absolute top-12 left-0 w-full h-0.5 bg-slate-100 dark:bg-slate-800 -translate-y-1/2 hidden md:block z-0"></div>
            
            <div *ngFor="let step of service()!.howItWorks" class="relative z-10 text-center">
              <div class="w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center mx-auto mb-6 text-xl font-bold border-4 border-white dark:border-slate-800 shadow-xl">
                {{ step.step }}
              </div>
              <h3 class="text-xl font-bold mb-3 dark:text-white">{{ step.title }}</h3>
              <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{{ step.desc }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Why Choose ParcelX -->
      <section class="py-24 bg-slate-900 dark:bg-slate-950 text-white transition-colors duration-300">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 class="text-4xl font-extrabold mb-8">Why Choose <span class="text-primary">ParcelX</span> for this service?</h2>
              <div class="space-y-8">
                <div *ngFor="let benefit of service()!.benefits" class="flex gap-4">
                  <div class="flex-shrink-0 w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center border border-primary/30">
                    <lucide-icon [name]="CheckCircle2" class="w-5 h-5 text-primary"></lucide-icon>
                  </div>
                  <div>
                    <h4 class="text-lg font-bold mb-1">{{ benefit.title }}</h4>
                    <p class="text-slate-400 text-sm">{{ benefit.desc }}</p>
                  </div>
                </div>
              </div>
            </div>
            <div class="relative">
              <div class="aspect-video bg-slate-800 dark:bg-slate-900 rounded-3xl border border-white/10 dark:border-slate-800 flex items-center justify-center overflow-hidden">
                <img [src]="service()!.image" [alt]="service()!.name" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700">
              </div>
            </div>

          </div>
        </div>
      </section>

      <!-- CTA Section -->
      <section class="py-20 bg-primary transition-colors duration-300">
        <div class="max-w-4xl mx-auto px-4 text-center">
          <h2 class="text-3xl md:text-4xl font-extrabold text-white mb-8">Ready to get started with {{ service()!.name }}?</h2>
          
          <ng-container *ngIf="!authService.isAuthenticated(); else roleCTA">
            <button (click)="modalService.openLoginModal()" 
                    class="bg-white text-primary hover:bg-slate-50 font-bold px-10 py-4 rounded-full text-lg shadow-xl shadow-black/10 transition-all active:scale-95 flex items-center gap-2 mx-auto">
              Ship Now <lucide-icon [name]="ArrowRight" class="w-5 h-5"></lucide-icon>
            </button>
          </ng-container>

          <ng-template #roleCTA>
            <div *ngIf="authService.getRole() === 'CUSTOMER'">
              <p class="text-white/80 mb-8 font-medium italic">Ready to ship? Create a delivery now in your dashboard.</p>
              <button (click)="navigateToDashboard()" 
                      class="bg-secondary dark:bg-slate-900 text-white hover:bg-secondary/90 dark:hover:bg-slate-800 font-bold px-10 py-4 rounded-full text-lg shadow-xl shadow-black/10 transition-all active:scale-95 flex items-center gap-2 mx-auto">
                Create Delivery <lucide-icon [name]="ArrowRight" class="w-5 h-5"></lucide-icon>
              </button>
            </div>
            <div *ngIf="authService.getRole() === 'ADMIN'">
              <p class="text-white/80 mb-8 font-medium italic">Monitor and manage all service deliveries from your command center.</p>
              <button (click)="navigateToDashboard()" 
                      class="bg-secondary dark:bg-slate-900 text-white hover:bg-secondary/90 dark:hover:bg-slate-800 font-bold px-10 py-4 rounded-full text-lg shadow-xl shadow-black/10 transition-all active:scale-95 flex items-center gap-2 mx-auto">
                Go to Admin Dashboard <lucide-icon [name]="ArrowRight" class="w-5 h-5"></lucide-icon>
              </button>
            </div>
          </ng-template>
        </div>
      </section>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class ServiceDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  authService = inject(AuthService);
  modalService = inject(ModalService);

  service = signal<ServiceContent | null>(null);

  readonly CheckCircle2 = CheckCircle2;
  readonly ArrowRight = ArrowRight;

  private services: Record<string, ServiceContent> = {
    'express-parcel': {
      id: 'express-parcel',
      name: 'Express Parcel',
      icon: Truck,
      description: 'Fast and reliable door-to-door parcel delivery across India with real-time tracking and guaranteed delivery timelines.',
      image: '/images/services/express-parcel.jpg',
      features: [
        { title: 'GPS Tracking', desc: 'Real-time GPS tracking for every shipment.', icon: Globe },
        { title: 'Same Day Pickup', desc: 'Schedule a pickup and we will be there today.', icon: Clock },
        { title: 'Proof of Delivery', desc: 'Digital confirmation with recipient signature.', icon: ShieldCheck },
        { title: 'Fragile Handling', desc: 'Specialized handling for delicate items.', icon: Package }
      ],
      howItWorks: [
        { step: '1', title: 'Book Online', desc: 'Enter details and get an instant quote.' },
        { step: '2', title: 'Doorstep Pickup', desc: 'Our agent collects the parcel from you.' },
        { step: '3', title: 'Live Updates', desc: 'Track your parcel until it reaches its destination.' }
      ],
      benefits: [
        { title: 'Pan India Coverage', desc: 'Deliveries to over 15,000+ pincodes.' },
        { title: '99.5% Success Rate', desc: 'Most reliable express service in the industry.' },
        { title: 'Instant Tracking', desc: 'AWB generated the moment you book.' }
      ]
    },
    'same-day-delivery': {
      id: 'same-day-delivery',
      name: 'Same-Day Delivery',
      icon: Clock,
      description: 'Order before noon and get your parcel delivered the same day within your city.',
      image: '/images/services/same-day.jpg',
      features: [
        { title: 'Noon Cutoff', desc: 'Book before 12 PM for guaranteed same-day delivery.', icon: Clock },
        { title: 'City-wide Reach', desc: 'Complete coverage across major metro cities.', icon: Globe },
        { title: 'Priority Status', desc: 'Your parcels move in the fast lane.', icon: Zap },
        { title: 'Agent Support', desc: 'Dedicated support for your urgent shipments.', icon: User }
      ],
      howItWorks: [
        { step: '1', title: 'Place Order', desc: 'Book your urgent shipment before 12 PM.' },
        { step: '2', title: 'Rapid Pickup', desc: 'Pickup within 2 hours of booking.' },
        { step: '3', title: 'Same Day Delivery', desc: 'Recipient receives the parcel by evening.' }
      ],
      benefits: [
        { title: 'Ultra Fast', desc: 'Perfect for urgent documents and medicines.' },
        { title: 'No Extra Wait', desc: 'Why wait for tomorrow when you can have it today?' },
        { title: 'Live Agent Tracking', desc: 'See your delivery agent on the map.' }
      ]
    },
    'international': {
      id: 'international',
      name: 'International Shipping',
      icon: Globe,
      description: 'Ship parcels across borders with customs clearance support and international tracking.',
      image: '/images/services/international.jpg',
      features: [
        { title: '220+ Countries', desc: 'Global reach to almost every corner of the world.', icon: Globe },
        { title: 'Customs Support', desc: 'Expert assistance with international documentation.', icon: ShieldCheck },
        { title: 'End-to-End Tracking', desc: 'Visibility across international carriers.', icon: Truck },
        { title: 'Carrier Options', desc: 'Choose from multiple global shipping partners.', icon: Package }
      ],
      howItWorks: [
        { step: '1', title: 'Global Booking', desc: 'Enter destination and parcel weight/dims.' },
        { step: '2', title: 'Customs Check', desc: 'We help you prepare all necessary paperwork.' },
        { step: '3', title: 'Global Delivery', desc: 'Seamless handover and tracked delivery.' }
      ],
      benefits: [
        { title: 'Hassle-free Customs', desc: 'We take the complexity out of cross-border shipping.' },
        { title: 'Competitive Rates', desc: 'Best international rates through our global network.' },
        { title: 'Secure Worldwide', desc: 'Reliable delivery to the US, Europe, and Asia.' }
      ]
    },
    'secure-logistics': {
      id: 'secure-logistics',
      name: 'Secure Logistics',
      icon: ShieldCheck,
      description: 'High-value shipment handling with enhanced security protocols and insured delivery.',
      image: '/images/services/secure-logistics.jpg',
      features: [
        { title: 'Tamper-proof', desc: 'Advanced packaging that shows any signs of interference.', icon: ShieldCheck },
        { title: 'Fully Insured', desc: 'Complete coverage for high-value goods.', icon: ShieldCheck },
        { title: 'Chain of Custody', desc: 'Every touchpoint is logged and verified.', icon: User },
        { title: 'OTP Verified', desc: 'Delivery only after OTP verification from recipient.', icon: ShieldCheck }
      ],
      howItWorks: [
        { step: '1', title: 'Declare Value', desc: 'Specify item value for insurance purposes.' },
        { step: '2', title: 'Secure Pack', desc: 'Our team applies high-security packaging.' },
        { step: '3', title: 'Safe Handover', desc: 'OTP based delivery by background verified agents.' }
      ],
      benefits: [
        { title: 'Total Peace of Mind', desc: 'Zero risk for your high-value shipments.' },
        { title: 'Trusted Network', desc: 'Only our most senior and verified agents handle these.' },
        { title: 'Full Liability', desc: 'We take 100% responsibility for secure transit.' }
      ]
    },
    'warehousing': {
      id: 'warehousing',
      name: 'Warehousing & Fulfillment',
      icon: Package,
      description: 'Flexible warehousing and fulfillment solutions for businesses of all sizes.',
      image: '/images/services/warehousing.jpg',
      features: [
        { title: 'National Network', desc: 'Storage space available across India.', icon: Globe },
        { title: 'Live Inventory', desc: 'Track your stock levels in real-time.', icon: ClipboardList },
        { title: 'Auto Fulfillment', desc: 'Pick, pack, and ship orders as they come.', icon: Truck },
        { title: 'Climate Control', desc: 'Temperature controlled zones for sensitive stock.', icon: ShieldCheck }
      ],
      howItWorks: [
        { step: '1', title: 'Stock Inward', desc: 'Send your inventory to our nearest hub.' },
        { step: '2', title: 'Integration', desc: 'Connect your store to our WMS.' },
        { step: '3', title: 'Fulfillment', desc: 'We ship orders within 2 hours of placement.' }
      ],
      benefits: [
        { title: '40% Cost Reduction', desc: 'Lower your operational and shipping overhead.' },
        { title: 'Instant Scalability', desc: 'Grow your business without hiring or renting.' },
        { title: 'Prime Delivery', desc: 'Deliver faster by storing stock closer to customers.' }
      ]
    }
  };

  ngOnInit() {
    this.route.data.subscribe(data => {
      const serviceId = data['service'];
      if (this.services[serviceId]) {
        this.service.set(this.services[serviceId]);
      } else {
        this.router.navigate(['/']);
      }
    });
  }

  navigateToDashboard() {
    const role = this.authService.getRole();
    if (role === 'ADMIN') {
      this.router.navigate(['/dashboard/admin']);
    } else {
      this.router.navigate(['/dashboard/customer'], { queryParams: { section: 'create-delivery' } });
    }
  }
}


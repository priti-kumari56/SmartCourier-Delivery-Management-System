import { Component, inject, signal, HostListener, ElementRef, computed, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ModalService } from '../../../core/services/modal.service';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';
import { 
  LucideAngularModule, 
  Package, 
  Truck, 
  ShieldCheck, 
  User, 
  LogOut, 
  ChevronDown, 
  Bell, 
  Clock, 
  Globe, 
  LayoutDashboard,
  Moon,
  Sun,
  X
} from 'lucide-angular';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, CommonModule, MatButtonModule, MatMenuModule, MatIconModule, LucideAngularModule, FormsModule, DecimalPipe],
  template: `
    <nav class="sticky top-0 z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors duration-300">
      <div class="max-w-full mx-auto px-4 sm:px-6 lg:px-6">
        <div class="flex items-center justify-between h-20">
          <!-- Left: Logo or Page Name -->
          <div class="flex-shrink-0">
            <a *ngIf="!isDashboard()" routerLink="/" class="flex items-center gap-2 group">
              <div class="bg-primary p-2 rounded-lg group-hover:rotate-12 transition-transform flex items-center justify-center">
                <lucide-icon [name]="Package" class="text-white w-6 h-6"></lucide-icon>
              </div>
              <span class="text-2xl font-bold tracking-tight text-secondary dark:text-white flex items-center">Parcel<span class="text-primary">X</span></span>
            </a>
            <div *ngIf="isDashboard()" class="flex items-center gap-4">
               <h2 class="text-xl font-bold text-slate-800 dark:text-slate-100">{{ dashboardTitle() }}</h2>
            </div>
          </div>

          <!-- Right: Navigation + Auth Actions -->
          <div class="flex items-center space-x-8">
            <!-- Navigation Items (Hidden on Dashboard) -->
            <div *ngIf="!isDashboard()" class="hidden md:flex items-center space-x-8">
              <div class="relative services-dropdown-container">
                <button (click)="toggleDropdown($event)" 
                        class="flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300 hover:text-primary transition-colors py-2 focus:outline-none">
                  Services <lucide-icon [name]="ChevronDown" [class.rotate-180]="isDropdownOpen()" class="w-4 h-4 transition-transform"></lucide-icon>
                </button>
                
                <div *ngIf="isDropdownOpen()" 
                     class="absolute top-full left-0 mt-2 w-64 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div class="p-2 space-y-1">
                    <a *ngFor="let item of serviceItems" 
                       [routerLink]="item.link" 
                       (click)="closeDropdown()"
                       class="flex items-center gap-3 px-4 py-3 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-primary hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg transition-all group">
                      <lucide-icon [name]="item.icon" class="w-4 h-4 text-slate-400 group-hover:text-primary"></lucide-icon>
                      <span>{{ item.label }}</span>
                    </a>
                  </div>
                </div>
              </div>

              <a (click)="handleTrackClick()" class="font-semibold text-slate-600 dark:text-slate-300 hover:text-primary transition-colors cursor-pointer py-2">Track</a>
              <a routerLink="/solutions" class="font-semibold text-slate-600 dark:text-slate-300 hover:text-primary transition-colors py-2">Solutions</a>
            </div>

            <!-- New Features: Get a Quote & Theme Toggle -->
            <div class="flex items-center space-x-3">
              <button (click)="showQuoteModal.set(true)" 
                      class="hidden sm:block border border-gray-300 dark:border-slate-600 rounded-lg px-4 py-1.5 text-sm font-medium text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                Get a Quote
              </button>

              <button (click)="toggleTheme()" 
                      class="w-9 h-9 rounded-full border border-gray-200 dark:border-slate-700 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-slate-800 transition-all duration-200 text-slate-600 dark:text-slate-400">
                <lucide-icon [name]="isDarkMode() ? Sun : Moon" class="w-4 h-4"></lucide-icon>
              </button>

              <!-- Subtle vertical separator -->
              <div class="h-6 w-[1px] bg-slate-200 dark:bg-slate-700 hidden sm:block"></div>
            </div>

            <!-- Auth Actions -->
            <div class="flex items-center space-x-4">
              <ng-container *ngIf="!authService.isAuthenticated(); else userMenu">
                <a routerLink="/login" class="text-slate-600 dark:text-slate-300 hover:text-primary font-semibold transition-colors py-2">Login</a>
                <button (click)="handleShipNowClick()" class="px-6 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-full font-bold shadow-lg shadow-primary/20 transition-all active:scale-95">
                  Ship Now
                </button>
              </ng-container>

              <ng-template #userMenu>
                <div class="flex items-center gap-4">
                  <div class="relative notif-dropdown-container">
                    <button (click)="toggleNotif($event)" class="text-slate-400 hover:text-primary transition-colors relative p-2 rounded-full hover:bg-slate-50 dark:hover:bg-slate-800">
                      <lucide-icon [name]="Bell" class="w-5 h-5"></lucide-icon>
                      <span *ngIf="notificationService.unreadCount() > 0" 
                            class="absolute top-1.5 right-1.5 w-4 h-4 bg-primary text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900 animate-pulse">
                        {{ notificationService.unreadCount() }}
                      </span>
                    </button>
                    
                    <div *ngIf="isNotifOpen()" 
                         class="absolute top-full right-0 mt-3 w-80 md:w-96 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-700 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                      <div class="p-4 border-b border-slate-50 dark:border-slate-700 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
                        <h3 class="font-bold text-slate-800 dark:text-slate-100">Notifications</h3>
                        <button (click)="notificationService.markAllAsRead()" 
                                class="text-xs font-bold text-primary hover:text-primary/80 transition-colors">
                          Mark all as read
                        </button>
                      </div>
                      
                      <div class="max-h-[420px] overflow-y-auto overflow-x-hidden hide-scrollbar scroll-smooth">
                        <div *ngIf="notificationService.notifications().length === 0" class="py-12 text-center">
                          <div class="w-16 h-16 bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-4">
                            <lucide-icon [name]="Bell" class="w-8 h-8 text-slate-200 dark:text-slate-700"></lucide-icon>
                          </div>
                          <p class="text-slate-400 text-sm italic">No notifications yet</p>
                        </div>
                        
                        <div class="divide-y divide-slate-50 dark:divide-slate-700">
                          <div *ngFor="let n of notificationService.notifications()" 
                               [class.bg-blue-50/30]="!n.read"
                               class="p-4 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors cursor-pointer group">
                            <div class="flex gap-4">
                              <div [class]="'w-2 h-2 mt-2 rounded-full flex-shrink-0 ' + 
                                          (n.type === 'success' ? 'bg-green-500' : 
                                           n.type === 'info' ? 'bg-blue-500' : 
                                           n.type === 'warning' ? 'bg-orange-500' : 'bg-red-500')"></div>
                              <div class="flex-grow min-w-0">
                                <p class="text-sm text-slate-700 dark:text-slate-300 leading-snug break-words">{{ n.message }}</p>
                                <div class="flex items-center gap-2 mt-2">
                                  <lucide-icon [name]="Clock" class="w-3 h-3 text-slate-300 dark:text-slate-500"></lucide-icon>
                                  <span class="text-[10px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">{{ n.timestamp | date:'shortTime' }}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div class="relative profile-dropdown-container">
                    <div class="flex items-center gap-2 cursor-pointer pl-2" (click)="toggleProfileDropdown($event)">
                      <div class="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-sm font-semibold text-slate-700 dark:text-slate-300">
                        {{ userInitial() }}
                      </div>
                      <span class="text-sm font-medium text-secondary dark:text-slate-300">{{ userName() }}</span>
                      <svg class="w-4 h-4 text-slate-500 transition-transform" [class.rotate-180]="isProfileOpen()" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                      </svg>
                    </div>

                    <!-- Dropdown Menu -->
                    <div *ngIf="isProfileOpen()" 
                         class="absolute top-full right-0 mt-2 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 min-w-[160px] z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                      <div class="py-1">
                        <div class="flex items-center gap-2 px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer text-sm text-slate-700 dark:text-slate-300 transition-colors"
                             [routerLink]="getDashboardLink()" (click)="isProfileOpen.set(false)">
                          <svg class="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
                          </svg>
                          <span>Dashboard</span>
                        </div>

                        <div class="flex items-center gap-2 px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer text-sm text-red-600 transition-colors border-t border-slate-50 dark:border-slate-700"
                             (click)="authService.logout(); isProfileOpen.set(false)">
                          <svg class="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
                          </svg>
                          <span>Logout</span>
                        </div>
                      </div>
                    </div>
                    </div>
                  </div>
              </ng-template>
            </div>
          </div>
        </div>
      </div>
    </nav>

    <!-- Get a Quote Modal -->
    <div *ngIf="showQuoteModal()" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 transition-all animate-in fade-in duration-300" (click)="closeQuoteModal()">
      <div class="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-md mx-auto p-8 relative overflow-hidden animate-in zoom-in slide-in-from-bottom-4 duration-300" (click)="$event.stopPropagation()">
        <button (click)="closeQuoteModal()" class="absolute top-6 right-6 p-2 rounded-xl bg-slate-50 dark:bg-slate-700 text-slate-400 hover:text-red-600 transition-all">
          <lucide-icon [name]="X" class="w-5 h-5"></lucide-icon>
        </button>

        <div class="mb-8">
          <h2 class="text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-2">Get a Quote</h2>
          <p class="text-slate-500 dark:text-slate-400 font-medium">Estimate your shipping cost in seconds</p>
        </div>

        <form (ngSubmit)="calculateQuote()" class="space-y-5">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1.5">
              <label class="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">From City</label>
              <select [(ngModel)]="quoteForm.fromCity" name="fromCity" class="w-full bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-red-500 transition-all appearance-none cursor-pointer">
                <option value="">Select city</option>
                <option *ngFor="let city of cities" [value]="city">{{ city }}</option>
              </select>
            </div>
            <div class="space-y-1.5">
              <label class="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">To City</label>
              <select [(ngModel)]="quoteForm.toCity" name="toCity" class="w-full bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-red-500 transition-all appearance-none cursor-pointer">
                <option value="">Select city</option>
                <option *ngFor="let city of cities" [value]="city">{{ city }}</option>
              </select>
            </div>
          </div>

          <div class="space-y-1.5">
            <label class="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Weight (kg)</label>
            <input type="number" [(ngModel)]="quoteForm.weight" name="weight" placeholder="Enter weight in kg" step="0.1" min="0.1"
                   class="w-full bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-red-500 transition-all">
          </div>

          <div class="space-y-1.5">
            <label class="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Service Type</label>
            <select [(ngModel)]="quoteForm.serviceType" name="serviceType" class="w-full bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-red-500 transition-all appearance-none cursor-pointer">
              <option value="">Select service</option>
              <option value="STANDARD">Standard Delivery</option>
              <option value="EXPRESS">Express Parcel</option>
              <option value="OVERNIGHT">Overnight Delivery</option>
              <option value="INTERNATIONAL">International Shipping</option>
            </select>
          </div>

          <p *ngIf="quoteError" class="text-red-500 text-xs font-bold animate-pulse">{{ quoteError }}</p>

          <button type="submit" class="w-full bg-primary hover:bg-red-700 text-white py-4 rounded-2xl font-black text-sm shadow-xl shadow-red-500/20 transition-all active:scale-[0.98] mt-4">
            Calculate Estimated Cost
          </button>
        </form>

        <!-- Result Card -->
        <div *ngIf="quoteResult" class="mt-8 p-6 bg-slate-900 rounded-2xl border border-slate-800 animate-in slide-in-from-top-4 duration-300 relative overflow-hidden">
          <div class="absolute top-0 right-0 p-4 opacity-10">
            <lucide-icon [name]="Truck" class="w-24 h-24 text-white"></lucide-icon>
          </div>
          <div class="relative z-10">
            <p class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Estimated Shipping Cost</p>
            <h3 class="text-4xl font-black text-white tracking-tighter mb-4">₹{{ quoteResult.amount | number:'1.0-0' }}</h3>
            
            <div class="grid grid-cols-2 gap-4 pt-4 border-t border-slate-800">
              <div class="space-y-1">
                <p class="text-[9px] font-black text-slate-500 uppercase tracking-widest">Route</p>
                <p class="text-xs font-bold text-slate-300">{{ quoteForm.fromCity }} ➔ {{ quoteForm.toCity }}</p>
              </div>
              <div class="space-y-1">
                <p class="text-[9px] font-black text-slate-500 uppercase tracking-widest">Est. Delivery</p>
                <p class="text-xs font-bold text-red-400">{{ quoteResult.deliveryDays }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .hide-scrollbar {
      -ms-overflow-style: none;
      scrollbar-width: none;
    }
    .hide-scrollbar::-webkit-scrollbar {
      display: none;
    }
  `]
})
export class NavbarComponent implements OnInit {
  authService = inject(AuthService);
  notificationService = inject(NotificationService);
  modalService = inject(ModalService);
  router = inject(Router);
  elRef = inject(ElementRef);
  
  isDarkMode = signal(false);
  showQuoteModal = signal(false);
  isDropdownOpen = signal(false);
  isProfileOpen = signal(false);
  isNotifOpen = signal(false);
  userName = computed(() => this.authService.user()?.fullName || 'User');
  userInitial = computed(() => this.userName().charAt(0).toUpperCase());

  isDashboard = computed(() => this.router.url.includes('/dashboard'));
  dashboardTitle = computed(() => {
    if (this.router.url.includes('/admin')) return 'Admin Dashboard';
    if (this.router.url.includes('/customer')) return 'Customer Dashboard';
    return '';
  });

  readonly Package = Package;
  readonly Truck = Truck;
  readonly ShieldCheck = ShieldCheck;
  readonly User = User;
  readonly LogOut = LogOut;
  readonly ChevronDown = ChevronDown;
  readonly Bell = Bell;
  readonly Clock = Clock;
  readonly Globe = Globe;
  readonly LayoutDashboard = LayoutDashboard;
  readonly Sun = Sun;
  readonly Moon = Moon;
  readonly X = X;

  // Quote Form Data
  quoteForm = {
    fromCity: '',
    toCity: '',
    weight: 0,
    serviceType: ''
  };
  quoteResult: { amount: number, deliveryDays: string } | null = null;
  quoteError = '';

  cities = [
    'Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata',
    'Hyderabad', 'Pune', 'Ahmedabad', 'Jaipur', 
    'Lucknow', 'Surat', 'Chandigarh'
  ];

  cityZones: {[key: string]: number} = {
    'Mumbai': 1, 'Pune': 1, 'Ahmedabad': 1, 'Surat': 1,
    'Delhi': 2, 'Jaipur': 2, 'Lucknow': 2, 'Chandigarh': 2,
    'Bangalore': 3, 'Chennai': 3, 'Hyderabad': 3,
    'Kolkata': 4
  };

  serviceRates: {[key: string]: {base: number, perKg: number, days: string}} = {
    'STANDARD': { base: 50, perKg: 20, days: '5-7 business days' },
    'EXPRESS': { base: 100, perKg: 35, days: '2-3 business days' },
    'OVERNIGHT': { base: 200, perKg: 50, days: 'Next business day' },
    'INTERNATIONAL': { base: 500, perKg: 100, days: '7-14 business days' }
  };

  serviceItems = [
    { label: 'Express Parcel', link: '/services/express-parcel', icon: Truck },
    { label: 'Same-Day Delivery', link: '/services/same-day-delivery', icon: Clock },
    { label: 'International', link: '/services/international', icon: Globe },
    { label: 'Secure Logistics', link: '/services/secure-logistics', icon: ShieldCheck },
    { label: 'Warehousing', link: '/services/warehousing', icon: Package }
  ];

  ngOnInit() {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark') {
      document.documentElement.classList.add('dark');
      this.isDarkMode.set(true);
    }
  }

  toggleTheme() {
    this.isDarkMode.update(v => !v);
    if (this.isDarkMode()) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }

  calculateQuote() {
    this.quoteError = '';
    const { fromCity, toCity, weight, serviceType } = this.quoteForm;

    if (!fromCity || !toCity || !weight || !serviceType) {
      this.quoteError = 'Please fill all fields';
      return;
    }

    if (fromCity === toCity) {
      this.quoteError = 'Source and destination cannot be same';
      return;
    }

    if (weight <= 0) {
      this.quoteError = 'Please enter valid weight';
      return;
    }

    const rate = this.serviceRates[serviceType];
    const fromZone = this.cityZones[fromCity];
    const toZone = this.cityZones[toCity];

    let multiplier = 1.5;
    if (fromZone === toZone) {
      multiplier = 1.2;
    }

    const cost = (rate.base + weight * rate.perKg) * multiplier;
    this.quoteResult = {
      amount: Math.round(cost),
      deliveryDays: rate.days
    };
  }

  closeQuoteModal() {
    this.showQuoteModal.set(false);
    this.quoteResult = null;
    this.quoteError = '';
    this.quoteForm = { fromCity: '', toCity: '', weight: 0, serviceType: '' };
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (!this.elRef.nativeElement.querySelector('.services-dropdown-container')?.contains(event.target)) {
      this.isDropdownOpen.set(false);
    }
    if (!this.elRef.nativeElement.querySelector('.profile-dropdown-container')?.contains(event.target)) {
      this.isProfileOpen.set(false);
    }
    if (!this.elRef.nativeElement.querySelector('.notif-dropdown-container')?.contains(event.target)) {
      this.isNotifOpen.set(false);
    }
  }

  toggleNotif(event: MouseEvent) {
    event.stopPropagation();
    this.isNotifOpen.update(v => !v);
    this.isProfileOpen.set(false);
    this.isDropdownOpen.set(false);
  }

  toggleProfileDropdown(event: MouseEvent) {
    event.stopPropagation();
    this.isProfileOpen.update(v => !v);
  }

  toggleDropdown(event: MouseEvent) {
    event.stopPropagation();
    this.isDropdownOpen.update(v => !v);
  }

  closeDropdown() {
    this.isDropdownOpen.set(false);
  }

  handleTrackClick() {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/track']);
    } else {
      this.modalService.openLoginModal();
    }
  }

  handleShipNowClick() {
    if (this.authService.isAuthenticated()) {
      this.router.navigate([this.getDashboardLink()], { queryParams: { section: 'create-delivery' } });
    } else {
      this.modalService.openLoginModal();
    }
  }

  getDashboardLink() {
    const role = this.authService.getRole();
    if (role === 'ADMIN') return '/dashboard/admin';
    return '/dashboard/customer';
  }
}

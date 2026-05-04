import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/landing/landing.component').then(m => m.LandingPageComponent),
    title: 'ParcelX | Smart Logistics'
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent),
    title: 'Login | ParcelX'
  },
  {
    path: 'signup',
    loadComponent: () => import('./pages/signup/signup.component').then(m => m.SignupComponent),
    title: 'Sign Up | ParcelX'
  },
  {
    path: 'dashboard/customer',
    loadComponent: () => import('./pages/customer-dashboard/customer-dashboard.component').then(m => m.CustomerDashboardComponent),
    canActivate: [authGuard, roleGuard(['CUSTOMER'])],
    title: 'Customer Dashboard | ParcelX'
  },
  {
    path: 'dashboard/admin',
    loadComponent: () => import('./pages/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent),
    canActivate: [authGuard, roleGuard(['ADMIN'])],
    title: 'Admin Dashboard | ParcelX'
  },
  {
    path: 'services/express-parcel',
    loadComponent: () => import('./pages/service-detail/service-detail.component').then(m => m.ServiceDetailComponent),
    data: { service: 'express-parcel' },
    title: 'Express Parcel | ParcelX'
  },
  {
    path: 'services/same-day-delivery',
    loadComponent: () => import('./pages/service-detail/service-detail.component').then(m => m.ServiceDetailComponent),
    data: { service: 'same-day-delivery' },
    title: 'Same-Day Delivery | ParcelX'
  },
  {
    path: 'services/international',
    loadComponent: () => import('./pages/service-detail/service-detail.component').then(m => m.ServiceDetailComponent),
    data: { service: 'international' },
    title: 'International Shipping | ParcelX'
  },
  {
    path: 'services/secure-logistics',
    loadComponent: () => import('./pages/service-detail/service-detail.component').then(m => m.ServiceDetailComponent),
    data: { service: 'secure-logistics' },
    title: 'Secure Logistics | ParcelX'
  },
  {
    path: 'services/warehousing',
    loadComponent: () => import('./pages/service-detail/service-detail.component').then(m => m.ServiceDetailComponent),
    data: { service: 'warehousing' },
    title: 'Warehousing & Fulfillment | ParcelX'
  },
  {
    path: 'solutions',
    loadComponent: () => import('./pages/solutions/solutions.component').then(m => m.SolutionsComponent),
    title: 'Logistics Solutions | ParcelX'
  },
  {
    path: 'track',
    loadComponent: () => import('./pages/track/track.component').then(m => m.TrackComponent),
    title: 'Track Your Shipment | ParcelX'
  },
  // Catch all
  { path: '**', redirectTo: '' }
];

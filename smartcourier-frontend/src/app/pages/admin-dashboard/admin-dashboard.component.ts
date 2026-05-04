import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AdminService } from '../../core/services/admin.service';
import { AuthService } from '../../core/services/auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { 
  LucideAngularModule, 
  LayoutDashboard, 
  Truck, 
  Users, 
  FileBarChart, 
  AlertTriangle, 
  Search,
  RefreshCw,
  LogOut,
  User,
  Package,
  TrendingUp,
  CheckCircle2,
  Clock,
  Trash2,
  MoreVertical,
  Flag,
  FileCheck,
  Shield,
  UserCheck,
  UserX,
  FileSearch,
  Activity,
  Box,
  ClipboardList,
  PlusCircle,
  Globe,
  Database
} from 'lucide-angular';
import { ToastService } from '../../shared/services/toast.service';
import { DashboardResponse, DeliveryResponse, ReportResponse } from '../../core/models/models';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, LucideAngularModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {
  adminService = inject(AdminService);
  authService = inject(AuthService);
  toastService = inject(ToastService);
  fb = inject(FormBuilder);
  http = inject(HttpClient);

  baseUrl = '';
  authBaseUrl = '';

  activeSection = signal<string>('overview');
  activeExceptionTab = signal<string>('DELAYED');
  stats = signal<DashboardResponse | null>(null);
  adminDeliveries = signal<any[]>([]);
  exceptionDeliveries = signal<any[]>([]);
  feignDeliveries = signal<any[]>([]);
  feignTracking = signal<any[]>([]);
  reports = signal<ReportResponse | null>(null);
  allUsers = signal<any[]>([]);
  isLoading = signal<boolean>(false);
  selectedStatusFilter = signal<string>('ALL');

  // Modal / Detail state
  selectedDelivery = signal<any | null>(null);
  showDetailModal = signal<boolean>(false);
  showUpdateStatusModal = signal<boolean>(false);
  showFlagModal = signal<boolean>(false);
  showResolveModal = signal<boolean>(false);
  showCreateModal = signal<boolean>(false);
  
  // Search/Detail state
  searchIdInput: number | null = null;
  adminSearchIdInput: number | null = null;
  userSearchIdInput: number | null = null;
  detailDelivery = signal<any | null>(null);
  adminDetailDelivery = signal<any | null>(null);
  adminSearchError = signal<boolean>(false);
  userSearchError = signal<boolean>(false);
  feignSearchError = signal<boolean>(false);
  selectedUser = signal<any | null>(null);
  feignTrackingNo = '';

  // Forms (Admin Service specific)
  adminDeliveryForm = this.fb.group({
    trackingNumber: ['', Validators.required],
    customerId: [0, Validators.required],
    customerEmail: ['', [Validators.required, Validators.email]],
    serviceType: ['EXPRESS', Validators.required],
    status: ['DRAFT', Validators.required],
    senderCity: ['', Validators.required],
    receiverCity: ['', Validators.required],
    charges: [0, Validators.required]
  });

  statusUpdateForm = this.fb.group({
    id: [0, Validators.required],
    status: ['DRAFT', Validators.required]
  });

  resolveForm = this.fb.group({
    id: [0, Validators.required],
    resolvedNote: ['', Validators.required],
    newStatus: ['DELIVERED', Validators.required]
  });

  flagForm = this.fb.group({
    id: [0, Validators.required],
    reason: ['', Validators.required]
  });

  readonly Icons = {
    LayoutDashboard, Truck, Users, FileBarChart, AlertTriangle, Search, RefreshCw, 
    LogOut, User, Package, TrendingUp, CheckCircle2, Clock, Trash2, MoreVertical, 
    Flag, FileCheck, Shield, UserCheck, UserX, FileSearch, Activity, Box, ClipboardList, PlusCircle, Globe, Database
  };

  lastUpdated = signal<string>('Just now');

  ngOnInit() {
    this.loadStats();
    // Auto-load admin records and exceptions on init
    this.loadAdminDeliveries();
    this.activeExceptionTab.set('DELAYED');
    this.loadExceptions();
  }

  setActiveSection(section: string) {
    this.activeSection.set(section);
    if (section === 'overview') this.loadStats();
    if (section === 'admin-records') this.loadAdminDeliveries();
    if (section === 'exceptions') this.loadExceptions();
    if (section === 'reports') this.loadReports();
    if (section === 'users') this.loadUsers();
    if (section === 'feign-tools') this.loadFeignDeliveries();
  }

  setExceptionTab(tab: string) {
    this.activeExceptionTab.set(tab);
    this.loadExceptions();
  }

  // Admin Service API Calls
  loadStats() {
    this.isLoading.set(true);
    this.adminService.getDashboard().subscribe({
      next: (data) => {
        this.stats.set(data);
        this.lastUpdated.set(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        this.isLoading.set(false);
      },
      error: () => {
        this.toastService.error('Failed to load dashboard data');
        this.isLoading.set(false);
      }
    });
  }

  getAdminDelivery() {
    if (this.adminSearchIdInput) {
      this.isLoading.set(true);
      this.adminSearchError.set(false);
      this.adminDetailDelivery.set(null);
      
      this.adminService.getDeliveryById(this.adminSearchIdInput).subscribe({
        next: (data: any) => {
          this.adminDetailDelivery.set(data);
          this.isLoading.set(false);
        },
        error: () => {
          this.toastService.error('Admin record not found');
          this.adminSearchError.set(true);
          this.isLoading.set(false);
        }
      });
    }
  }

  loadAdminDeliveries() {
    this.isLoading.set(true);
    const status = this.selectedStatusFilter();
    console.log('Loading admin deliveries for status:', status);
    
    const obs = (status === 'ALL' || !status)
      ? this.adminService.getAllDeliveries() 
      : this.adminService.getByStatus(status);

    obs.subscribe({
      next: (data: any[]) => {
        console.log('Received admin deliveries:', data);
        this.adminDeliveries.set(Array.isArray(data) ? data : []);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('API Error in loadAdminDeliveries:', err);
        this.toastService.error('Failed to load delivery records');
        this.adminDeliveries.set([]);
        this.isLoading.set(false);
      }
    });
  }

  setStatusFilter(status: string) {
    this.selectedStatusFilter.set(status);
    this.loadAdminDeliveries();
  }

  createAdminDelivery() {
    if (this.adminDeliveryForm.valid) {
      this.isLoading.set(true);
      const rawData = this.adminDeliveryForm.value;
      const formattedData = {
        ...rawData,
        customerId: Number(rawData.customerId),
        charges: Number(rawData.charges),
        serviceType: rawData.serviceType?.toUpperCase(),
        status: rawData.status?.toUpperCase()
      };

      this.adminService.createDelivery(formattedData as any).subscribe({
        next: () => {
          this.toastService.success('Delivery Created Successfully');
          this.loadAdminDeliveries();
          this.adminDeliveryForm.reset({ serviceType: 'EXPRESS', status: 'DRAFT', customerId: 0, charges: 0 });
          this.showCreateModal.set(false);
          this.isLoading.set(false);
        },
        error: (err) => {
          this.toastService.error(err.error?.message || 'Failed to create delivery');
          this.isLoading.set(false);
        }
      });
    }
  }

  openUpdateStatus(delivery: any) {
    this.selectedDelivery.set(delivery);
    this.statusUpdateForm.patchValue({
      id: delivery.id,
      status: delivery.status
    });
    this.showUpdateStatusModal.set(true);
  }

  updateDeliveryStatus() {
    if (this.statusUpdateForm.valid) {
      const { id, status } = this.statusUpdateForm.value;
      this.adminService.updateStatus(id!, status!).subscribe({
        next: () => {
          this.toastService.success(`Status Updated to ${status}`);
          this.showUpdateStatusModal.set(false);
          this.loadAdminDeliveries();
          this.loadExceptions();
          this.loadStats();
        },
        error: (err) => this.toastService.error(err.error?.message || 'Update failed')
      });
    }
  }

  quickStatusUpdate(delivery: any, newStatus: string) {
    this.isLoading.set(true);
    this.adminService.updateStatus(delivery.id, newStatus).subscribe({
      next: () => {
        this.toastService.success(`Status Updated to ${newStatus}`);
        this.loadAdminDeliveries();
        this.loadExceptions();
        this.loadStats();
        this.isLoading.set(false);
      },
      error: (err) => {
        this.toastService.error(err.error?.message || 'Quick update failed');
        this.isLoading.set(false);
      }
    });
  }

  deleteDelivery(id: number) {
    const confirmed = window.confirm(`Are you sure you want to delete delivery #${id}?`);
    if (!confirmed) return;

    const token = localStorage.getItem('token')
               || localStorage.getItem('authToken')
               || sessionStorage.getItem('token')
               || sessionStorage.getItem('authToken');

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    this.http.delete(`${this.baseUrl}/admin/deliveries/${id}`, { 
      headers, 
      responseType: 'text'   // CRITICAL: backend returns plain string, not JSON
    }).subscribe({
      next: (response) => {
        // SUCCESS — backend deleted it
        this.toastService.success('Delivery deleted successfully');
        this.loadAdminDeliveries();  // reload table
      },
      error: (err) => {
        // Only show failure if it is actually a real HTTP error (4xx, 5xx)
        console.error('Delete error:', err);
        this.toastService.error('Delete failed: ' + (err.error || err.message));
      }
    });
  }

  openFlagModal(delivery: any) {
    this.selectedDelivery.set(delivery);
    this.flagForm.patchValue({ id: delivery.id, reason: '' });
    this.showFlagModal.set(true);
  }

  flagException() {
    if (this.flagForm.valid) {
      const { id, reason } = this.flagForm.value;
      this.adminService.flagDelivery(id!, reason!).subscribe({
        next: () => {
          this.toastService.success('Delivery Flagged Successfully');
          this.showFlagModal.set(false);
          this.loadAdminDeliveries();
          this.loadExceptions();
        },
        error: (err) => this.toastService.error(err.error?.message || 'Flag failed')
      });
    }
  }

  openResolveModal(delivery: any) {
    this.selectedDelivery.set(delivery);
    this.resolveForm.patchValue({ 
      id: delivery.id, 
      resolvedNote: '', 
      newStatus: 'DELIVERED' 
    });
    this.showResolveModal.set(true);
  }

  resolveException() {
    if (this.resolveForm.valid) {
      const { id, resolvedNote, newStatus } = this.resolveForm.value;
      this.adminService.resolveDelivery(id!, resolvedNote!, newStatus!).subscribe({
        next: () => {
          this.toastService.success('Exception Resolved Successfully');
          this.showResolveModal.set(false);
          this.loadAdminDeliveries();
          this.loadExceptions();
          this.loadStats();
        },
        error: (err) => this.toastService.error(err.error?.message || 'Resolution failed')
      });
    }
  }

  loadExceptions() {
    this.isLoading.set(true);
    const status = this.activeExceptionTab();
    console.log('Loading exceptions for status:', status);
    this.adminService.getByStatus(status).subscribe({
      next: (data: any[]) => {
        console.log('Received exceptions:', data);
        this.exceptionDeliveries.set(Array.isArray(data) ? data : []);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('API Error in loadExceptions:', err);
        this.exceptionDeliveries.set([]);
        this.isLoading.set(false);
      }
    });
  }

  viewDetail(delivery: any) {
    this.isLoading.set(true);
    this.adminService.getDeliveryById(delivery.id).subscribe({
      next: (data) => {
        this.selectedDelivery.set(data);
        this.showDetailModal.set(true);
        this.isLoading.set(false);
      },
      error: () => {
        this.toastService.error('Failed to fetch latest delivery details');
        // Fallback to local data if API fails
        this.selectedDelivery.set(delivery);
        this.showDetailModal.set(true);
        this.isLoading.set(false);
      }
    });
  }

  loadReports() {
    this.isLoading.set(true);
    this.adminService.getReports().subscribe({
      next: (data: ReportResponse) => {
        this.reports.set(data);
        this.isLoading.set(false);
        this.toastService.success('Reports updated successfully');
      },
      error: () => {
        this.toastService.error('Failed to load system reports');
        this.isLoading.set(false);
      }
    });
  }

  getBarWidth(value: number, total: number): string {
    if (!total) return '0%';
    return (value / total * 100) + '%';
  }

  getTopCities() {
    if (!this.reports()?.deliveriesByCity) return [];
    return Object.entries(this.reports()!.deliveriesByCity)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
  }

  // Feign Endpoints (from Admin Service)
  loadFeignDeliveries() {
    this.isLoading.set(true);
    this.adminService.feignDeliveries().subscribe({
      next: (data: any[]) => {
        this.feignDeliveries.set(data);
        this.isLoading.set(false);
      }
    });
  }

  getFeignDelivery() {
    if (this.searchIdInput) {
      this.isLoading.set(true);
      this.feignSearchError.set(false);
      this.detailDelivery.set(null);
      
      this.adminService.feignDeliveryById(this.searchIdInput).subscribe({
        next: (data: any) => {
          this.detailDelivery.set(data);
          this.isLoading.set(false);
        },
        error: () => {
          this.toastService.error('External delivery record not found');
          this.feignSearchError.set(true);
          this.isLoading.set(false);
        }
      });
    }
  }

  getFeignTracking() {
    if (this.feignTrackingNo) {
      this.isLoading.set(true);
      this.feignSearchError.set(false);
      this.feignTracking.set([]);
      
      this.adminService.feignTrack(this.feignTrackingNo).subscribe({
        next: (data: any[]) => {
          this.feignTracking.set(data);
          this.isLoading.set(false);
          if (data.length === 0) {
            this.toastService.error('No tracking history found for this number');
            this.feignSearchError.set(true);
          }
        },
        error: () => {
          this.toastService.error('Tracking identity not found in external system');
          this.feignSearchError.set(true);
          this.isLoading.set(false);
        }
      });
    }
  }

  // Auth Service API Calls (User Management)
  // User Management (via Admin Service)
  loadUsers() {
    this.isLoading.set(true);
    this.adminService.getUsers().subscribe({
      next: (data: any[]) => {
        this.allUsers.set(data);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  findUserById() {
    if (this.userSearchIdInput) {
      this.isLoading.set(true);
      this.userSearchError.set(false);
      this.selectedUser.set(null);
      
      this.adminService.getUserById(this.userSearchIdInput).subscribe({
        next: (data) => {
          this.selectedUser.set(data);
          this.isLoading.set(false);
        },
        error: () => {
          this.toastService.error('User not found in system');
          this.userSearchError.set(true);
          this.isLoading.set(false);
        }
      });
    }
  }

  deleteUser(id: number) {
    const confirmed = window.confirm(`Are you sure you want to delete user #${id}?`);
    if (!confirmed) return;

    const token = localStorage.getItem('token')
               || localStorage.getItem('authToken')
               || sessionStorage.getItem('token')
               || sessionStorage.getItem('authToken');

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    this.http.delete(`${this.authBaseUrl}/auth/users/${id}`, {
      headers,
      responseType: 'text'   // CRITICAL: backend returns plain string, not JSON
    }).subscribe({
      next: (response) => {
        this.toastService.success('User deleted successfully');
        this.loadUsers();  // reload table
      },
      error: (err) => {
        console.error('Delete user error:', err);
        this.toastService.error('Delete failed: ' + (err.error || err.message));
      }
    });
  }

  getStatusClass(status: string) {
    switch (status) {
      case 'DRAFT': return 'bg-slate-100 text-slate-800';
      case 'BOOKED': return 'bg-blue-100 text-blue-800';
      case 'PICKED_UP': return 'bg-purple-100 text-purple-800';
      case 'IN_TRANSIT': return 'bg-indigo-100 text-indigo-800';
      case 'OUT_FOR_DELIVERY': return 'bg-orange-100 text-orange-800';
      case 'DELIVERED': return 'bg-green-100 text-green-800';
      case 'DELAYED': return 'bg-yellow-100 text-yellow-800';
      case 'FAILED': return 'bg-red-100 text-red-800';
      case 'RETURNED': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }
}

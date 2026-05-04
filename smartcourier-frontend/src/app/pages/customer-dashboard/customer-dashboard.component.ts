import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { DeliveryService } from '../../core/services/delivery.service';
import { TrackingService } from '../../core/services/tracking.service';
import { NotificationService } from '../../core/services/notification.service';
import { 
  LucideAngularModule, 
  Package, 
  PlusCircle, 
  Search, 
  History, 
  Upload, 
  FileText, 
  Download, 
  ShieldCheck,
  LogOut,
  User,
  LayoutDashboard,
  RefreshCw,
  Clock,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Truck,
  FileSearch,
  List,
  FileCheck,
  Bell,
  Activity,
  Globe,
  ClipboardList
} from 'lucide-angular';
import { ToastService } from '../../shared/services/toast.service';
import { DeliveryResponse, DeliveryStatus } from '../../core/models/models';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, LucideAngularModule, MatMenuModule, MatButtonModule, MatIconModule],
  templateUrl: './customer-dashboard.component.html',
  styleUrls: ['./customer-dashboard.component.css']
})
export class CustomerDashboardComponent implements OnInit {
  authService = inject(AuthService);
  deliveryService = inject(DeliveryService);
  trackingService = inject(TrackingService);
  toastService = inject(ToastService);
  fb = inject(FormBuilder);
  route = inject(ActivatedRoute);
  notificationService = inject(NotificationService);
  http = inject(HttpClient);


  activeSection = signal<string>('my-deliveries');
  deliveries = signal<DeliveryResponse[]>([]);
  isLoading = signal<boolean>(false);
  
  // Tracking section state
  trackingNumberInput = '';
  trackedDelivery = signal<DeliveryResponse | null>(null);
  trackingEvents = signal<any[]>([]);
  proofError = signal<string | null>(null);

  // Form for new delivery
  deliveryForm = this.fb.group({
    serviceType: ['EXPRESS', Validators.required],
    senderAddress: this.fb.group({
      fullName: ['', Validators.required],
      phone: ['', Validators.required],
      street: ['', Validators.required],
      city: ['', Validators.required],
      state: ['', Validators.required],
      pincode: ['', Validators.required],
      country: ['', Validators.required]
    }),
    receiverAddress: this.fb.group({
      fullName: ['', Validators.required],
      phone: ['', Validators.required],
      street: ['', Validators.required],
      city: ['', Validators.required],
      state: ['', Validators.required],
      pincode: ['', Validators.required],
      country: ['', Validators.required]
    }),
    packageDetails: this.fb.group({
      description: ['', Validators.required],
      weightKg: [0, [Validators.required, Validators.min(0.1)]],
      lengthCm: [0, Validators.required],
      widthCm: [0, Validators.required],
      heightCm: [0, Validators.required],
      category: ['GENERAL', Validators.required]
    })
  });

  // Document section state
  selectedFile: File | null = null;
  uploadedDocuments = signal<any[]>([]);
  downloadStatus = signal<'idle' | 'success' | 'error'>('idle');
  documentError = signal<string | null>(null);


  // Tracking Event state
  eventForm = this.fb.group({
    trackingNumber: ['', Validators.required],
    deliveryId: [0, Validators.required],
    status: ['IN_TRANSIT', Validators.required],
    location: ['', Validators.required],
    description: ['', Validators.required]
  });

  deliveryIdInput: number | null = null;
  deliveryProof = signal<any>(null);
  proofForm = this.fb.group({
    trackingNumber: ['', Validators.required],
    deliveryId: [0, Validators.required],
    receiverName: ['', Validators.required],
    signature: ['']
  });

  // Management section state
  statusUpdateForm = this.fb.group({
    id: [0, Validators.required],
    status: ['DRAFT', Validators.required]
  });

  scheduleForm = this.fb.group({
    id: [0, Validators.required],
    scheduledPickup: ['', Validators.required]
  });

  searchIdInput: number | null = null;
  detailDelivery = signal<DeliveryResponse | null>(null);
  deliveryIdForTracking: number | null = null;

  // Icons
  readonly Icons = {
    Package, PlusCircle, Search, History, Upload, FileText, Download, ShieldCheck,
    LogOut, User, LayoutDashboard, RefreshCw, Clock, MapPin, CheckCircle2, AlertCircle, Truck, FileSearch, List, FileCheck, Bell, Activity, Globe, ClipboardList
  };

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['section']) {
        this.setActiveSection(params['section']);
      } else {
        this.loadDeliveries();
      }
    });
  }


  setActiveSection(section: string) {
    this.activeSection.set(section);
    if (section === 'my-deliveries') {
      this.loadDeliveries();
    }
  }

  copyToClipboard(text: string | number) {
    navigator.clipboard.writeText(text.toString()).then(() => {
      this.toastService.success('ID copied to clipboard');
    });
  }

  loadDeliveries() {
    const customerId = this.authService.getCurrentCustomerId();
    if (customerId) {
      this.isLoading.set(true);
      this.deliveryService.getByCustomer(customerId).subscribe({
        next: (data) => {
          this.deliveries.set(data);
          this.isLoading.set(false);
        },
        error: (err) => {
          this.toastService.error(err.error?.message || 'Failed to load deliveries');
          this.isLoading.set(false);
        }
      });
    }
  }

  createDelivery() {
    if (this.deliveryForm.valid) {
      this.isLoading.set(true);
      const userJson = localStorage.getItem('user');
      const user = userJson ? JSON.parse(userJson) : null;
      
      const request = {
        ...this.deliveryForm.value,
        customerId: user?.id
      };
      this.deliveryService.createDelivery(request as any).subscribe({
        next: (response) => {
          this.toastService.success('Delivery created successfully');
          this.notificationService.addNotification(`New Delivery Created: ${response.trackingNumber}`, 'success');
          this.setActiveSection('my-deliveries');
          this.deliveryForm.reset({ serviceType: 'EXPRESS' });
          this.isLoading.set(false);
        },
        error: (err) => {
          this.toastService.error(err.error?.message || 'Failed to create delivery');
          this.isLoading.set(false);
        }
      });
    }
  }

  trackShipment() {
    if (this.trackingNumberInput.trim()) {
      this.isLoading.set(true);
      this.trackedDelivery.set(null);
      this.trackingEvents.set([]);

      this.deliveryService.trackByNumber(this.trackingNumberInput).subscribe({
        next: (data) => {
          if (!this.authService.isMyDelivery(data)) {
            this.toastService.error('No record found for your account.');
            this.isLoading.set(false);
            return;
          }
          this.trackedDelivery.set(data);
          
          this.trackingService.getTracking(this.trackingNumberInput).subscribe({
            next: (events) => {
              const history = data.trackingHistory || [];
              const combinedEvents = [...(data.trackingEvents || []), ...history, ...events];
              
              // Filter unique events and sort by time desc
              const seen = new Set();
              const uniqueEvents = combinedEvents.filter(e => {
                const key = `${e.status}-${e.location}-${e.timestamp || e.eventTime}`;
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
              }).sort((a: any, b: any) => {
                const timeA = new Date(a.timestamp || a.eventTime || 0).getTime();
                const timeB = new Date(b.timestamp || b.eventTime || 0).getTime();
                return timeB - timeA;
              });
              
              this.trackingEvents.set(uniqueEvents);
              this.isLoading.set(false);
              this.scrollTo('trackResult');
            },
            error: () => {
              this.trackingEvents.set(data.trackingHistory || data.trackingEvents || []);
              this.isLoading.set(false);
            }
          });
        },
        error: () => {
          this.toastService.error('Shipment not found');
          this.isLoading.set(false);
        }
      });
    }
  }

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
  }

  uploadDocument() {
    if (this.selectedFile && this.trackingNumberInput && this.deliveryIdInput) {
      this.isLoading.set(true);
      
      // First check ownership
      this.deliveryService.getDeliveryById(this.deliveryIdInput).subscribe({
        next: (delivery) => {
          if (!this.authService.isMyDelivery(delivery)) {
            this.toastService.error('No record found for your account.');
            this.isLoading.set(false);
            return;
          }
          
          this.trackingService.uploadDocument(this.trackingNumberInput, this.deliveryIdInput!, this.selectedFile!).subscribe({
            next: (doc) => {
              this.toastService.success(`Document ${doc.fileName} uploaded successfully`);
              this.selectedFile = null;
              this.loadDocuments();
              this.isLoading.set(false);
            },
            error: () => {
              this.toastService.error('Upload failed');
              this.isLoading.set(false);
            }
          });
        },
        error: () => {
          this.toastService.error('No record found for your account.');
          this.isLoading.set(false);
        }
      });
    }
  }

  loadDocuments() {
    if (this.trackingNumberInput) {
      this.isLoading.set(true);
      this.documentError.set(null);
      this.uploadedDocuments.set([]);
      
      // Fetch delivery first to check ownership
      this.deliveryService.trackByNumber(this.trackingNumberInput).subscribe({
        next: (delivery) => {
          if (!this.authService.isMyDelivery(delivery)) {
            this.documentError.set('No record found for your account.');
            this.isLoading.set(false);
            return;
          }
          
          this.trackingService.getDocuments(this.trackingNumberInput).subscribe({
            next: (docs) => {
              this.uploadedDocuments.set(docs);
              this.isLoading.set(false);
            },
            error: () => {
              this.documentError.set('Could not fetch documents. Please try again.');
              this.isLoading.set(false);
            }
          });
        },
        error: () => {
          this.documentError.set('No record found for your account.');
          this.isLoading.set(false);
        }
      });
    }
  }

  getFileTypeLabel(mimeType: string): string {
    const map: {[key: string]: string} = {
      'image/png': 'PNG Image',
      'image/jpeg': 'JPEG Image',
      'image/jpg': 'JPEG Image',
      'application/pdf': 'PDF Document',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Word Document',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'Excel Spreadsheet',
      'text/plain': 'Text File'
    };
    return map[mimeType] 
      || mimeType?.split('/')?.[1] 
      || 'Unknown Type';
  }

  downloadDoc(id: number, filename?: string) {
    this.downloadStatus.set('idle');
    this.http.get(`/tracking/documents/download/${id}`, { 
      observe: 'response', 
      responseType: 'blob' 
    }).subscribe({
      next: (response) => {
        let fileName = filename || 'document';
        const contentDisposition = response.headers.get('Content-Disposition');
        
        if (contentDisposition) {
          const matches = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
          if (matches?.[1]) {
            fileName = matches[1].replace(/['"]/g, '');
          }
        }
        
        const blob = new Blob([response.body as Blob], { 
          type: response.headers.get('Content-Type') || 'application/octet-stream' 
        });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.click();
        window.URL.revokeObjectURL(url);
        this.downloadStatus.set('success');
      },
      error: () => {
        this.toastService.error('Download Failed: Could not download this document.');
        this.downloadStatus.set('error');
      }
    });
  }


  submitEvent() {
    if (this.eventForm.valid) {
      this.isLoading.set(true);
      const deliveryId = this.eventForm.value.deliveryId;
      
      // First check ownership
      this.deliveryService.getDeliveryById(deliveryId!).subscribe({
        next: (delivery) => {
          if (!this.authService.isMyDelivery(delivery)) {
            this.toastService.error('No record found for your account.');
            this.isLoading.set(false);
            return;
          }
          
          this.trackingService.addEvent(this.eventForm.value as any).subscribe({
            next: () => {
              this.toastService.success('Tracking event added');
              this.eventForm.reset({ status: 'IN_TRANSIT' });
              this.isLoading.set(false);
            },
            error: () => {
              this.toastService.error('Failed to add event');
              this.isLoading.set(false);
            }
          });
        },
        error: () => {
          this.toastService.error('No record found for your account.');
          this.isLoading.set(false);
        }
      });
    }
  }

  getProof() {
    if (this.trackingNumberInput) {
      this.isLoading.set(true);
      this.proofError.set(null);
      this.deliveryProof.set(null);
      
      // Fetch delivery first to check ownership
      this.deliveryService.trackByNumber(this.trackingNumberInput).subscribe({
        next: (delivery) => {
          if (!this.authService.isMyDelivery(delivery)) {
            this.proofError.set('No record found for your account.');
            this.isLoading.set(false);
            return;
          }
          
          this.trackingService.getProof(this.trackingNumberInput).subscribe({
            next: (proof) => {
              this.deliveryProof.set(proof);
              this.isLoading.set(false);
              this.scrollTo('proofResult');
            },
            error: () => {
              this.proofError.set('No proof found for this tracking number');
              this.isLoading.set(false);
            }
          });
        },
        error: () => {
          this.proofError.set('No record found for your account.');
          this.isLoading.set(false);
        }
      });
    }
  }

  submitProof() {
    if (this.proofForm.valid) {
      this.isLoading.set(true);
      const deliveryId = this.proofForm.value.deliveryId;
      
      // First check ownership
      this.deliveryService.getDeliveryById(deliveryId!).subscribe({
        next: (delivery) => {
          if (!this.authService.isMyDelivery(delivery)) {
            this.toastService.error('No record found for your account.');
            this.isLoading.set(false);
            return;
          }
          
          this.trackingService.submitProof(this.proofForm.value as any).subscribe({
            next: (proof) => {
              this.toastService.success('Proof submitted successfully');
              this.deliveryProof.set(proof);
              this.isLoading.set(false);
            },
            error: () => {
              this.toastService.error('Failed to submit proof');
              this.isLoading.set(false);
            }
          });
        },
        error: () => {
          this.toastService.error('No record found for your account.');
          this.isLoading.set(false);
        }
      });
    }
  }

  updateStatus() {
    if (this.statusUpdateForm.valid) {
      this.isLoading.set(true);
      const { id, status } = this.statusUpdateForm.value;
      
      // First check ownership if we don't have the delivery object
      this.deliveryService.getDeliveryById(id!).subscribe({
        next: (delivery) => {
          if (!this.authService.isMyDelivery(delivery)) {
            this.toastService.error('No record found for your account.');
            this.isLoading.set(false);
            return;
          }
          
          this.deliveryService.updateStatus(id!, status!).subscribe({
            next: () => {
              this.toastService.success('Status updated successfully');
              this.notificationService.addNotification(`Delivery #${id} status updated to ${status}`, 'info');
              this.loadDeliveries();
              this.isLoading.set(false);
            },
            error: () => {
              this.toastService.error('Failed to update status');
              this.isLoading.set(false);
            }
          });
        },
        error: () => {
          this.toastService.error('No record found for your account.');
          this.isLoading.set(false);
        }
      });
    }
  }

  schedulePickup() {
    if (this.scheduleForm.valid) {
      this.isLoading.set(true);
      const { id, scheduledPickup } = this.scheduleForm.value;
      
      // First check ownership
      this.deliveryService.getDeliveryById(id!).subscribe({
        next: (delivery) => {
          if (!this.authService.isMyDelivery(delivery)) {
            this.toastService.error('No record found for your account.');
            this.isLoading.set(false);
            return;
          }
          
          this.deliveryService.schedulePickup(id!, scheduledPickup!).subscribe({
            next: () => {
              this.toastService.success('Pickup scheduled successfully');
              this.loadDeliveries();
              this.isLoading.set(false);
            },
            error: () => {
              this.toastService.error('Failed to schedule pickup');
              this.isLoading.set(false);
            }
          });
        },
        error: () => {
          this.toastService.error('No record found for your account.');
          this.isLoading.set(false);
        }
      });
    }
  }

  getDeliveryById() {
    if (this.searchIdInput) {
      this.isLoading.set(true);
      this.deliveryService.getDeliveryById(this.searchIdInput).subscribe({
        next: (data) => {
          if (!this.authService.isMyDelivery(data)) {
            this.toastService.error('No record found for your account.');
            this.detailDelivery.set(null);
            this.isLoading.set(false);
            return;
          }
          this.detailDelivery.set(data);
          this.isLoading.set(false);
          this.scrollTo('searchResult');
        },
        error: () => {
          this.toastService.error('Delivery not found');
          this.isLoading.set(false);
        }
      });
    }
  }

  trackByDeliveryId() {
    if (this.deliveryIdForTracking) {
      this.isLoading.set(true);
      this.trackingEvents.set([]);
      
      // Fetch delivery first to check ownership
      this.deliveryService.getDeliveryById(this.deliveryIdForTracking).subscribe({
        next: (delivery) => {
          if (!this.authService.isMyDelivery(delivery)) {
            this.toastService.error('No record found for your account.');
            this.isLoading.set(false);
            return;
          }
          
          this.trackingService.getDeliveryTracking(this.deliveryIdForTracking!).subscribe({
            next: (events: any) => {
              this.trackingEvents.set(Array.isArray(events) ? events : events.trackingHistory || []);
              this.isLoading.set(false);
              this.scrollTo('trackByIdResult');
            },
            error: () => {
              this.toastService.error('No tracking history found for this ID');
              this.isLoading.set(false);
            }
          });
        },
        error: () => {
          this.toastService.error('No record found for your account.');
          this.isLoading.set(false);
        }
      });
    }
  }

  viewDelivery(delivery: DeliveryResponse) {
    // Show detail modal or panel - for now just set it as tracked delivery to reuse that view
    this.trackingNumberInput = delivery.trackingNumber;
    this.trackShipment();
    this.setActiveSection('track-shipment');
  }

  getStatusClass(status: string) {
    switch (status) {
      case 'DRAFT': return 'bg-gray-400 text-white';
      case 'BOOKED': return 'bg-blue-500 text-white';
      case 'PICKED_UP': return 'bg-purple-500 text-white';
      case 'IN_TRANSIT': return 'bg-yellow-500 text-white';
      case 'OUT_FOR_DELIVERY': return 'bg-orange-500 text-white';
      case 'DELIVERED': return 'bg-green-500 text-white';
      case 'DELAYED': return 'bg-red-500 text-white';
      case 'FAILED': return 'bg-red-600 text-white';
      case 'RETURNED': return 'bg-gray-600 text-white';
      default: return 'bg-gray-200 text-gray-800';
    }
  }

  private scrollTo(id: string) {
    setTimeout(() => {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start', inline: 'nearest' });
      }
    }, 150);
  }
}

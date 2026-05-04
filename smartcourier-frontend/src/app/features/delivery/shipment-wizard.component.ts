import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatStepperModule } from '@angular/material/stepper';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { LucideAngularModule, User, MapPin, Package, Check, Truck, ArrowRight, ArrowLeft } from 'lucide-angular';
import { DeliveryService } from '../../core/services/delivery.service';
import { DeliveryStatus } from '../../core/models/models';
import { ToastrService } from 'ngx-toastr';
import confetti from 'canvas-confetti';

@Component({
  selector: 'app-shipment-wizard',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatStepperModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSelectModule, LucideAngularModule],
  template: `
    <div class="min-h-screen bg-slate-50 py-12 px-4">
      <div class="max-w-4xl mx-auto">
        <div class="text-center mb-12 animate-fade-in">
          <h1 class="text-4xl font-extrabold text-secondary">Create a <span class="text-primary">Shipment</span></h1>
          <p class="text-slate-500 mt-2">Send your package anywhere in minutes.</p>
        </div>

        <div class="bg-white rounded-3xl p-8 md:p-12 shadow-xl border border-slate-100 animate-slide-up">
          <mat-stepper #stepper [linear]="true" color="warn">
            <!-- Step 1: Sender Details -->
            <mat-step [stepControl]="senderForm">
              <ng-template matStepLabel>Sender</ng-template>
              <form [formGroup]="senderForm" class="pt-10">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <mat-form-field appearance="outline" class="w-full">
                    <mat-label>Full Name</mat-label>
                    <input matInput formControlName="name" placeholder="John Doe">
                    <lucide-icon [name]="User" matPrefix class="w-4 h-4 text-slate-400 mr-2"></lucide-icon>
                  </mat-form-field>
                  <mat-form-field appearance="outline" class="w-full">
                    <mat-label>Phone Number</mat-label>
                    <input matInput formControlName="phone" placeholder="+91 98765 43210">
                  </mat-form-field>
                </div>
                <div formGroupName="address" class="space-y-6">
                  <mat-form-field appearance="outline" class="w-full">
                    <mat-label>Street Address</mat-label>
                    <input matInput formControlName="street" placeholder="123 MG Road">
                    <lucide-icon [name]="MapPin" matPrefix class="w-4 h-4 text-slate-400 mr-2"></lucide-icon>
                  </mat-form-field>
                  <div class="grid grid-cols-2 md:grid-cols-3 gap-6">
                    <mat-form-field appearance="outline">
                      <mat-label>City</mat-label>
                      <input matInput formControlName="city">
                    </mat-form-field>
                    <mat-form-field appearance="outline">
                      <mat-label>State</mat-label>
                      <input matInput formControlName="state">
                    </mat-form-field>
                    <mat-form-field appearance="outline">
                      <mat-label>Zip Code</mat-label>
                      <input matInput formControlName="zipCode">
                    </mat-form-field>
                  </div>
                </div>
                <div class="flex justify-end mt-10">
                  <button mat-raised-button color="warn" matStepperNext class="px-8 py-3 rounded-xl font-bold">
                    Next: Receiver <lucide-icon [name]="ArrowRight" class="w-4 h-4 ml-2 inline-block"></lucide-icon>
                  </button>
                </div>
              </form>
            </mat-step>

            <!-- Step 2: Receiver Details -->
            <mat-step [stepControl]="receiverForm">
              <ng-template matStepLabel>Receiver</ng-template>
              <form [formGroup]="receiverForm" class="pt-10">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <mat-form-field appearance="outline" class="w-full">
                    <mat-label>Full Name</mat-label>
                    <input matInput formControlName="name" placeholder="Jane Smith">
                    <lucide-icon [name]="User" matPrefix class="w-4 h-4 text-slate-400 mr-2"></lucide-icon>
                  </mat-form-field>
                  <mat-form-field appearance="outline" class="w-full">
                    <mat-label>Phone Number</mat-label>
                    <input matInput formControlName="phone" placeholder="+91 91234 56789">
                  </mat-form-field>
                </div>
                <div formGroupName="address" class="space-y-6">
                  <mat-form-field appearance="outline" class="w-full">
                    <mat-label>Street Address</mat-label>
                    <input matInput formControlName="street" placeholder="456 Park Avenue">
                    <lucide-icon [name]="MapPin" matPrefix class="w-4 h-4 text-slate-400 mr-2"></lucide-icon>
                  </mat-form-field>
                  <div class="grid grid-cols-2 md:grid-cols-3 gap-6">
                    <mat-form-field appearance="outline">
                      <mat-label>City</mat-label>
                      <input matInput formControlName="city">
                    </mat-form-field>
                    <mat-form-field appearance="outline">
                      <mat-label>State</mat-label>
                      <input matInput formControlName="state">
                    </mat-form-field>
                    <mat-form-field appearance="outline">
                      <mat-label>Zip Code</mat-label>
                      <input matInput formControlName="zipCode">
                    </mat-form-field>
                  </div>
                </div>
                <div class="flex justify-between mt-10">
                  <button mat-button matStepperPrevious class="text-slate-500 font-bold">
                    <lucide-icon [name]="ArrowLeft" class="w-4 h-4 mr-2 inline-block"></lucide-icon> Back
                  </button>
                  <button mat-raised-button color="warn" matStepperNext class="px-8 py-3 rounded-xl font-bold">
                    Next: Package <lucide-icon [name]="ArrowRight" class="w-4 h-4 ml-2 inline-block"></lucide-icon>
                  </button>
                </div>
              </form>
            </mat-step>

            <!-- Step 3: Package Details -->
            <mat-step [stepControl]="packageForm">
              <ng-template matStepLabel>Package</ng-template>
              <form [formGroup]="packageForm" class="pt-10">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                  <div class="space-y-6">
                    <mat-form-field appearance="outline" class="w-full">
                      <mat-label>Weight (kg)</mat-label>
                      <input matInput type="number" formControlName="weight">
                      <lucide-icon [name]="Package" matPrefix class="w-4 h-4 text-slate-400 mr-2"></lucide-icon>
                    </mat-form-field>
                    <div class="grid grid-cols-3 gap-4">
                      <mat-form-field appearance="outline">
                        <mat-label>Length</mat-label>
                        <input matInput type="number" formControlName="length">
                      </mat-form-field>
                      <mat-form-field appearance="outline">
                        <mat-label>Width</mat-label>
                        <input matInput type="number" formControlName="width">
                      </mat-form-field>
                      <mat-form-field appearance="outline">
                        <mat-label>Height</mat-label>
                        <input matInput type="number" formControlName="height">
                      </mat-form-field>
                    </div>
                  </div>
                  <mat-form-field appearance="outline" class="w-full">
                    <mat-label>Package Description</mat-label>
                    <textarea matInput formControlName="description" rows="5" placeholder="What's inside?"></textarea>
                  </mat-form-field>
                </div>
                <div class="flex justify-between mt-10">
                  <button mat-button matStepperPrevious class="text-slate-500 font-bold">
                    <lucide-icon [name]="ArrowLeft" class="w-4 h-4 mr-2 inline-block"></lucide-icon> Back
                  </button>
                  <button mat-raised-button color="warn" matStepperNext class="px-8 py-3 rounded-xl font-bold">
                    Review Summary <lucide-icon [name]="Check" class="w-4 h-4 ml-2 inline-block"></lucide-icon>
                  </button>
                </div>
              </form>
            </mat-step>

            <!-- Step 4: Summary -->
            <mat-step>
              <ng-template matStepLabel>Summary</ng-template>
              <div class="pt-10">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                  <div class="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                    <h4 class="font-bold text-slate-400 uppercase tracking-widest text-[10px] mb-4">Route Info</h4>
                    <div class="flex items-start gap-4 mb-6">
                      <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <div class="w-2 h-2 rounded-full bg-primary"></div>
                      </div>
                      <div>
                        <p class="font-bold text-secondary">{{ senderForm.get('name')?.value }}</p>
                        <p class="text-xs text-slate-500">{{ senderForm.get('address.city')?.value }}, {{ senderForm.get('address.state')?.value }}</p>
                      </div>
                    </div>
                    <div class="ml-4 border-l-2 border-dashed border-slate-200 h-10 mb-4"></div>
                    <div class="flex items-start gap-4">
                      <div class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0 border-2 border-white shadow-sm">
                        <lucide-icon [name]="MapPin" class="text-slate-400 w-4 h-4"></lucide-icon>
                      </div>
                      <div>
                        <p class="font-bold text-secondary">{{ receiverForm.get('name')?.value }}</p>
                        <p class="text-xs text-slate-500">{{ receiverForm.get('address.city')?.value }}, {{ receiverForm.get('address.state')?.value }}</p>
                      </div>
                    </div>
                  </div>

                  <div class="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                    <h4 class="font-bold text-slate-400 uppercase tracking-widest text-[10px] mb-4">Price Estimate</h4>
                    <div class="text-center py-6">
                      <span class="text-4xl font-extrabold text-secondary">₹450.00</span>
                      <p class="text-xs text-emerald-500 font-bold mt-2 uppercase tracking-wider">Inclusive of Taxes</p>
                    </div>
                    <div class="mt-4 p-4 bg-white rounded-xl border border-slate-100 flex items-center gap-3">
                      <lucide-icon [name]="Truck" class="text-primary w-5 h-5"></lucide-icon>
                      <span class="text-sm font-semibold">Standard Express Delivery</span>
                    </div>
                  </div>
                </div>

                <div class="flex justify-between mt-10">
                  <button mat-button matStepperPrevious class="text-slate-500 font-bold">Back</button>
                  <button mat-raised-button color="warn" class="px-12 py-4 rounded-2xl text-lg font-extrabold shadow-xl shadow-primary/20"
                          (click)="submit()">
                    Book & Pay Now
                  </button>
                </div>
              </div>
            </mat-step>
          </mat-stepper>
        </div>
      </div>
    </div>
  `
})
export class ShipmentWizardComponent {
  private fb = inject(FormBuilder);
  private deliveryService = inject(DeliveryService);
  private router = inject(Router);
  private toastr = inject(ToastrService);

  readonly User = User;
  readonly MapPin = MapPin;
  readonly Package = Package;
  readonly Check = Check;
  readonly Truck = Truck;
  readonly ArrowRight = ArrowRight;
  readonly ArrowLeft = ArrowLeft;

  senderForm = this.fb.group({
    name: ['', Validators.required],
    phone: ['', Validators.required],
    address: this.fb.group({
      street: ['', Validators.required],
      city: ['', Validators.required],
      state: ['', Validators.required],
      zipCode: ['', Validators.required],
      country: ['India']
    })
  });

  receiverForm = this.fb.group({
    name: ['', Validators.required],
    phone: ['', Validators.required],
    address: this.fb.group({
      street: ['', Validators.required],
      city: ['', Validators.required],
      state: ['', Validators.required],
      zipCode: ['', Validators.required],
      country: ['India']
    })
  });

  packageForm = this.fb.group({
    weight: [null, [Validators.required, Validators.min(0.1)]],
    length: [null, Validators.required],
    width: [null, Validators.required],
    height: [null, Validators.required],
    description: ['', Validators.required]
  });

  submit() {
    const delivery: any = {
      customerId: 1, // Mock
      serviceType: 'STANDARD',
      senderAddress: {
        fullName: this.senderForm.value.name,
        phone: this.senderForm.value.phone,
        ...this.senderForm.value.address,
        pincode: (this.senderForm.value.address as any).zipCode
      },
      receiverAddress: {
        fullName: this.receiverForm.value.name,
        phone: this.receiverForm.value.phone,
        ...this.receiverForm.value.address,
        pincode: (this.receiverForm.value.address as any).zipCode
      },
      packageDetails: {
        ...this.packageForm.value,
        weightKg: this.packageForm.value.weight,
        lengthCm: this.packageForm.value.length,
        widthCm: this.packageForm.value.width,
        heightCm: this.packageForm.value.height,
        category: 'GENERAL'
      }
    };

    this.deliveryService.createDelivery(delivery).subscribe({
      next: (res) => {
        this.toastr.success('Shipment Booked Successfully!');
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#dc2626', '#111827', '#4f46e5']
        });
        setTimeout(() => this.router.navigate(['/tracking', res.trackingNumber]), 2000);
      },
      error: () => this.toastr.error('Booking failed. Please check your details.')
    });
  }
}

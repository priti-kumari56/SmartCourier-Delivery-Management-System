import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { LucideAngularModule, User, Mail, Lock, Phone, Loader2, Package, Shield } from 'lucide-angular';
import { ToastService } from '../../shared/services/toast.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, LucideAngularModule],
  template: `
    <div class="min-h-screen bg-gray-50 dark:bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 transition-colors duration-300">
      <div class="sm:mx-auto sm:w-full sm:max-w-md">
        <div class="flex justify-center mb-6">
          <div class="bg-red-500 p-3 rounded-2xl shadow-lg shadow-red-500/20">
            <lucide-icon [name]="Package" class="text-white w-10 h-10"></lucide-icon>
          </div>
        </div>
        <h2 class="text-center text-3xl font-extrabold text-slate-900 dark:text-white">
          Create your account
        </h2>
        <p class="mt-2 text-center text-sm text-slate-500 dark:text-slate-400">
          Join India's most advanced logistics network
        </p>
      </div>

      <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div class="bg-white dark:bg-slate-900 py-10 px-6 shadow-xl shadow-slate-200/50 dark:shadow-none sm:rounded-2xl sm:px-12 border border-slate-100 dark:border-slate-800">
          <form [formGroup]="signupForm" (ngSubmit)="onSubmit()" class="space-y-5">
            <div>
              <label for="fullName" class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Full Name
              </label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <lucide-icon [name]="User" class="h-5 w-5" [class.text-red-500]="isFieldInvalid('fullName')" [class.text-slate-400]="!isFieldInvalid('fullName')"></lucide-icon>
                </div>
                <input id="fullName" formControlName="fullName" type="text" required
                       class="appearance-none block w-full pl-11 pr-3 py-3 border dark:bg-slate-800 dark:text-white rounded-xl shadow-sm placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 transition-all sm:text-sm"
                       [class.border-red-500]="isFieldInvalid('fullName')"
                       [class.focus:ring-red-500]="isFieldInvalid('fullName')"
                       [class.border-green-500]="isFieldValid('fullName')"
                       [class.focus:ring-green-500]="isFieldValid('fullName')"
                       [class.border-slate-200]="!isFieldInvalid('fullName') && !isFieldValid('fullName')"
                       [class.dark:border-slate-800]="!isFieldInvalid('fullName') && !isFieldValid('fullName')"
                       placeholder="Your Full Name">
              </div>
              <p *ngIf="isFieldInvalid('fullName')" class="text-red-500 text-xs mt-1 flex items-center gap-1">
                <span>⚠</span> Please enter a valid full name
              </p>
            </div>

            <div>
              <label for="email" class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Email Address
              </label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <lucide-icon [name]="Mail" class="h-5 w-5" [class.text-red-500]="isFieldInvalid('email')" [class.text-slate-400]="!isFieldInvalid('email')"></lucide-icon>
                </div>
                <input id="email" formControlName="email" type="email" required
                       class="appearance-none block w-full pl-11 pr-3 py-3 border dark:bg-slate-800 dark:text-white rounded-xl shadow-sm placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 transition-all sm:text-sm"
                       [class.border-red-500]="isFieldInvalid('email')"
                       [class.focus:ring-red-500]="isFieldInvalid('email')"
                       [class.border-green-500]="isFieldValid('email')"
                       [class.focus:ring-green-500]="isFieldValid('email')"
                       [class.border-slate-200]="!isFieldInvalid('email') && !isFieldValid('email')"
                       [class.dark:border-slate-800]="!isFieldInvalid('email') && !isFieldValid('email')"
                       placeholder="you@example.com">
              </div>
              <p *ngIf="isFieldInvalid('email')" class="text-red-500 text-xs mt-1 flex items-center gap-1">
                <span>⚠</span> Please enter a valid email address
              </p>
            </div>

            <div>
              <label for="phone" class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Phone Number
              </label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <lucide-icon [name]="Phone" class="h-5 w-5" [class.text-red-500]="phoneError()" [class.text-slate-400]="!phoneError()"></lucide-icon>
                </div>
                <input id="phone" formControlName="phone" type="tel" required
                       maxlength="16"
                       (input)="onPhoneInput($event)"
                       (blur)="onPhoneBlur()"
                       class="appearance-none block w-full pl-11 pr-3 py-3 border dark:bg-slate-800 dark:text-white rounded-xl shadow-sm placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 transition-all sm:text-sm"
                       [class.border-red-500]="phoneError()"
                       [class.focus:ring-red-500]="phoneError()"
                       [class.border-green-500]="signupForm.get('phone')?.touched && !phoneError() && signupForm.get('phone')?.valid"
                       [class.focus:ring-green-500]="signupForm.get('phone')?.touched && !phoneError() && signupForm.get('phone')?.valid"
                       [class.border-slate-200]="!phoneError() && !(signupForm.get('phone')?.touched && signupForm.get('phone')?.valid)"
                       [class.dark:border-slate-800]="!phoneError() && !(signupForm.get('phone')?.touched && signupForm.get('phone')?.valid)"
                       placeholder="+1 234 567 8900">
              </div>
              <p *ngIf="phoneError()" class="text-red-500 text-xs mt-1 flex items-center gap-1">
                <span>⚠</span> {{ phoneError() }}
              </p>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label for="password" class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Password
                </label>
                <div class="relative">
                  <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <lucide-icon [name]="Lock" class="h-5 w-5" [class.text-red-500]="isFieldInvalid('password')" [class.text-slate-400]="!isFieldInvalid('password')"></lucide-icon>
                  </div>
                  <input id="password" formControlName="password" type="password" required
                         class="appearance-none block w-full pl-11 pr-3 py-3 border dark:bg-slate-800 dark:text-white rounded-xl shadow-sm placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 transition-all sm:text-sm"
                         [class.border-red-500]="isFieldInvalid('password')"
                         [class.focus:ring-red-500]="isFieldInvalid('password')"
                         [class.border-green-500]="isFieldValid('password')"
                         [class.focus:ring-green-500]="isFieldValid('password')"
                         [class.border-slate-200]="!isFieldInvalid('password') && !isFieldValid('password')"
                         [class.dark:border-slate-800]="!isFieldInvalid('password') && !isFieldValid('password')"
                         placeholder="••••••••">
                </div>
              </div>
              <div>
                <label for="confirmPassword" class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Confirm
                </label>
                <div class="relative">
                  <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <lucide-icon [name]="Lock" class="h-5 w-5" [class.text-red-500]="isFieldInvalid('confirmPassword') || (signupForm.errors?.['mismatch'] && signupForm.get('confirmPassword')?.touched)" [class.text-slate-400]="!(isFieldInvalid('confirmPassword') || (signupForm.errors?.['mismatch'] && signupForm.get('confirmPassword')?.touched))"></lucide-icon>
                  </div>
                  <input id="confirmPassword" formControlName="confirmPassword" type="password" required
                         class="appearance-none block w-full pl-11 pr-3 py-3 border dark:bg-slate-800 dark:text-white rounded-xl shadow-sm placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 transition-all sm:text-sm"
                         [class.border-red-500]="isFieldInvalid('confirmPassword') || (signupForm.errors?.['mismatch'] && signupForm.get('confirmPassword')?.touched)"
                         [class.focus:ring-red-500]="isFieldInvalid('confirmPassword') || (signupForm.errors?.['mismatch'] && signupForm.get('confirmPassword')?.touched)"
                         [class.border-green-500]="isFieldValid('confirmPassword') && !signupForm.errors?.['mismatch']"
                         [class.focus:ring-green-500]="isFieldValid('confirmPassword') && !signupForm.errors?.['mismatch']"
                         [class.border-slate-200]="!(isFieldInvalid('confirmPassword') || (signupForm.errors?.['mismatch'] && signupForm.get('confirmPassword')?.touched)) && !(isFieldValid('confirmPassword') && !signupForm.errors?.['mismatch'])"
                         [class.dark:border-slate-800]="!(isFieldInvalid('confirmPassword') || (signupForm.errors?.['mismatch'] && signupForm.get('confirmPassword')?.touched)) && !(isFieldValid('confirmPassword') && !signupForm.errors?.['mismatch'])"
                         placeholder="••••••••">
                </div>
              </div>
            </div>

            <p *ngIf="isFieldInvalid('password')" class="text-red-500 text-xs mt-1 flex items-center gap-1">
              <span>⚠</span> Password must be 8+ chars with 1 uppercase and 1 number
            </p>
            <p *ngIf="signupForm.errors?.['mismatch'] && signupForm.get('confirmPassword')?.touched" class="text-red-500 text-xs mt-1 flex items-center gap-1">
              <span>⚠</span> Passwords do not match
            </p>

            <div class="pt-2">
              <button type="submit" [disabled]="signupForm.invalid || isLoading() || phoneError() !== ''"
                      class="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-lg text-sm font-bold text-white transition-all shadow-red-500/20"
                      [class.opacity-50]="signupForm.invalid || isLoading() || phoneError() !== ''"
                      [class.cursor-not-allowed]="signupForm.invalid || isLoading() || phoneError() !== ''"
                      [class.bg-red-500]="signupForm.invalid || isLoading() || phoneError() !== ''"
                      [class.bg-red-600]="!signupForm.invalid && !isLoading() && phoneError() === ''"
                      [class.hover:bg-red-700]="!signupForm.invalid && !isLoading() && phoneError() === ''"
                      [class.cursor-pointer]="!signupForm.invalid && !isLoading() && phoneError() === ''">
                <lucide-icon *ngIf="isLoading()" [name]="Loader2" class="animate-spin -ml-1 mr-3 h-5 w-5"></lucide-icon>
                {{ isLoading() ? 'Creating account...' : 'Create Account' }}
              </button>
            </div>
          </form>


          <div class="mt-6 text-center">
            <p class="text-sm text-slate-500 dark:text-slate-400">
              Already have an account?
              <a routerLink="/login" class="font-bold text-red-600 dark:text-red-400 hover:text-red-500 transition-colors">
                Sign in
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class SignupComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private toastService = inject(ToastService);

  isLoading = signal(false);
  phoneError = signal('');

  readonly User = User;
  readonly Mail = Mail;
  readonly Lock = Lock;
  readonly Phone = Phone;
  readonly Shield = Shield;
  readonly Loader2 = Loader2;
  readonly Package = Package;

  signupForm = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(2), Validators.pattern(/^[a-zA-Z\s]*$/)]],
    email: ['', [Validators.required, Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)]],
    phone: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(8), Validators.pattern(/^(?=.*[A-Z])(?=.*\d).+$/)]],
    confirmPassword: ['', Validators.required]
  }, { validators: this.passwordMatchValidator });

  passwordMatchValidator(g: any) {
    return g.get('password').value === g.get('confirmPassword').value
      ? null : { 'mismatch': true };
  }

  validatePhone(phone: string): string {
    if (!phone) return 'Phone number is required';

    const cleaned = phone.replace(/\s/g, '');

    if (!/^[+\d]+$/.test(cleaned)) {
      return 'Phone number must contain only digits';
    }

    const digitsOnly = cleaned.startsWith('+') ? cleaned.substring(1) : cleaned;

    if (digitsOnly.length < 7) {
      return 'Phone number must be at least 7 digits';
    }
    if (digitsOnly.length > 15) {
      return 'Phone number cannot exceed 15 digits';
    }

    return '';
  }

  onPhoneInput(event: any) {
    const value = event.target.value;
    if (value.length > 16) {
      event.target.value = value.substring(0, 16);
      this.signupForm.get('phone')?.setValue(event.target.value);
    }

    // Real-time validation
    if (!value) {
      this.phoneError.set('');
    } else {
      this.phoneError.set(this.validatePhone(value));
    }
  }

  onPhoneBlur() {
    const phone = this.signupForm.get('phone')?.value || '';
    this.phoneError.set(this.validatePhone(phone));
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.signupForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  isFieldValid(fieldName: string): boolean {
    const field = this.signupForm.get(fieldName);
    return !!(field && field.valid && (field.dirty || field.touched));
  }

  onSubmit() {
    // Final check for phone validation
    const phone = this.signupForm.get('phone')?.value || '';
    const phoneError = this.validatePhone(phone);
    if (phoneError) {
      this.phoneError.set(phoneError);
      return;
    }

    if (this.signupForm.valid) {
      this.isLoading.set(true);
      const { confirmPassword, ...data } = this.signupForm.value;
      this.authService.signup({ ...data, role: 'CUSTOMER' }).subscribe({
        next: () => {
          this.toastService.success('Account created successfully!');
          this.router.navigate(['/login']);
          this.isLoading.set(false);
        },
        error: (err) => {
          const errorMsg = err.error?.message || 'Registration failed. Please try again.';
          this.toastService.error(errorMsg);
          this.isLoading.set(false);
        }
      });
    }
  }
}

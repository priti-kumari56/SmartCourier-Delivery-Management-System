import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { LucideAngularModule, Mail, Lock, Loader2, Package } from 'lucide-angular';
import { ToastService } from '../../shared/services/toast.service';

@Component({
  selector: 'app-login',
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
          Welcome back
        </h2>
        <p class="mt-2 text-center text-sm text-slate-500 dark:text-slate-400">
          Enter your credentials to access your account
        </p>
      </div>

      <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div class="bg-white dark:bg-slate-900 py-10 px-6 shadow-xl shadow-slate-200/50 dark:shadow-none sm:rounded-2xl sm:px-12 border border-slate-100 dark:border-slate-800">
          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-6">
            <div>
              <label for="email" class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Email Address
              </label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <lucide-icon [name]="Mail" class="h-5 w-5 text-slate-400 dark:text-slate-500"></lucide-icon>
                </div>
                <input id="email" formControlName="email" type="email" required
                       class="appearance-none block w-full pl-11 pr-3 py-3 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm placeholder-slate-400 dark:placeholder-slate-600 dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all sm:text-sm"
                       placeholder="you@example.com">
              </div>
              <div *ngIf="loginForm.get('email')?.touched && loginForm.get('email')?.invalid" class="mt-1 text-xs text-red-500">
                Please enter a valid email address
              </div>
            </div>

            <div>
              <label for="password" class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Password
              </label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <lucide-icon [name]="Lock" class="h-5 w-5 text-slate-400 dark:text-slate-500"></lucide-icon>
                </div>
                <input id="password" formControlName="password" type="password" required
                       class="appearance-none block w-full pl-11 pr-3 py-3 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm placeholder-slate-400 dark:placeholder-slate-600 dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all sm:text-sm"
                       placeholder="••••••••">
              </div>
              <div *ngIf="loginForm.get('password')?.touched && loginForm.get('password')?.invalid" class="mt-1 text-xs text-red-500">
                Password is required (min 6 characters)
              </div>
            </div>

            <div class="flex items-center justify-between">
              <div class="flex items-center">
                <input id="remember-me" name="remember-me" type="checkbox"
                       class="h-4 w-4 text-red-600 focus:ring-red-500 border-slate-300 dark:border-slate-700 dark:bg-slate-800 rounded transition-colors">
                <label for="remember-me" class="ml-2 block text-sm text-slate-600 dark:text-slate-400">
                  Remember me
                </label>
              </div>

              <div class="text-sm">
                <a href="#" class="font-medium text-red-600 dark:text-red-400 hover:text-red-500">
                  Forgot password?
                </a>
              </div>
            </div>

            <div>
              <button type="submit" [disabled]="loginForm.invalid || isLoading()"
                      class="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-lg text-sm font-bold text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-red-500/20">
                <lucide-icon *ngIf="isLoading()" [name]="Loader2" class="animate-spin -ml-1 mr-3 h-5 w-5"></lucide-icon>
                {{ isLoading() ? 'Signing in...' : 'Sign in' }}
              </button>
            </div>
          </form>

          <div class="mt-8">
            <div class="relative">
              <div class="absolute inset-0 flex items-center">
                <div class="w-full border-t border-slate-200 dark:border-slate-800"></div>
              </div>
              <div class="relative flex justify-center text-sm">
                <span class="px-2 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400">
                  New to ParcelX?
                </span>
              </div>
            </div>

            <div class="mt-6">
              <a routerLink="/signup"
                 class="w-full flex justify-center py-3 px-4 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm text-sm font-bold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all">
                Create an account
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private toastService = inject(ToastService);

  isLoading = signal(false);
  
  readonly Mail = Mail;
  readonly Lock = Lock;
  readonly Loader2 = Loader2;
  readonly Package = Package;

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  onSubmit() {
    if (this.loginForm.valid) {
      this.isLoading.set(true);
      this.authService.login(this.loginForm.value).subscribe({
        next: (response) => {
          this.toastService.success(`Welcome back, ${response.fullName}!`);
          this.router.navigate(['/']);
          this.isLoading.set(false);
        },
        error: (err) => {
          const errorMsg = err.error?.message || 'Invalid email or password';
          this.toastService.error(errorMsg);
          this.isLoading.set(false);
        }
      });
    }
  }
}

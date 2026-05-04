import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ModalService } from '../../../core/services/modal.service';
import { LucideAngularModule, Lock, X } from 'lucide-angular';

@Component({
  selector: 'app-login-required-modal',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div *ngIf="modalService.showLoginModal()" class="fixed inset-0 z-[100] flex items-center justify-center">
      <!-- Overlay -->
      <div class="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" (click)="close()"></div>
      
      <!-- Modal Card -->
      <div class="relative bg-white dark:bg-slate-900 w-full max-w-md mx-4 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <!-- Close Button -->
        <button (click)="close()" class="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all">
          <lucide-icon [name]="X" class="w-5 h-5"></lucide-icon>
        </button>

        <div class="p-8 pt-10 text-center">
          <!-- Icon -->
          <div class="w-16 h-16 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <lucide-icon [name]="Lock" class="w-8 h-8"></lucide-icon>
          </div>

          <h2 class="text-2xl font-bold text-slate-900 dark:text-white mb-2">Login Required</h2>
          <p class="text-slate-500 dark:text-slate-400 mb-8">Please login or signup to continue with your request.</p>

          <div class="flex flex-col gap-3">
            <button (click)="navigateTo('/login')" 
                    class="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-3 rounded-xl shadow-lg shadow-red-500/20 transition-all">
              Login
            </button>
            <button (click)="navigateTo('/signup')" 
                    class="w-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold py-3 rounded-xl transition-all">
              Sign Up
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class LoginRequiredModalComponent {
  modalService = inject(ModalService);
  router = inject(Router);
  
  readonly Lock = Lock;
  readonly X = X;

  close() {
    this.modalService.closeLoginModal();
  }

  navigateTo(path: string) {
    this.close();
    this.router.navigate([path]);
  }
}

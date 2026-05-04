import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../services/toast.service';
import { LucideAngularModule, CheckCircle2, AlertCircle, X } from 'lucide-angular';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="fixed top-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none">
      <div *ngFor="let toast of toastService.toasts()" 
           [class]="toast.type === 'success' ? 'bg-emerald-600 border-emerald-500' : 'bg-red-600 border-red-500'"
           class="pointer-events-auto flex items-center gap-3 px-5 py-4 rounded-2xl shadow-2xl border min-w-[320px] max-w-[450px] animate-in slide-in-from-right-10 fade-in duration-300">
        
        <div class="flex-shrink-0">
          <lucide-icon [name]="toast.type === 'success' ? Icons.CheckCircle2 : Icons.AlertCircle" 
                      class="text-white w-6 h-6"></lucide-icon>
        </div>
        
        <div class="flex-grow">
          <p class="text-white font-bold leading-tight break-words">{{ toast.message }}</p>
        </div>
        
        <button (click)="toastService.remove(toast.id)" class="flex-shrink-0 text-white/60 hover:text-white transition-colors">
          <lucide-icon [name]="Icons.X" class="w-5 h-5"></lucide-icon>
        </button>
      </div>
    </div>
  `
})
export class ToastComponent {
  toastService = inject(ToastService);
  
  readonly Icons = {
    CheckCircle2,
    AlertCircle,
    X
  };
}

import { Component, inject, computed } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { LoginRequiredModalComponent } from './shared/components/login-required-modal/login-required-modal.component';
import { ToastComponent } from './shared/components/toast/toast.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent, LoginRequiredModalComponent, ToastComponent, CommonModule],
  template: `
    <div [class]="isDashboard() ? 'flex flex-col h-screen overflow-hidden' : 'flex flex-col min-h-screen'">
      <app-navbar></app-navbar>
      <main class="flex-1" [class.overflow-hidden]="isDashboard()">
        <router-outlet></router-outlet>
      </main>
      <app-footer *ngIf="!isDashboard()"></app-footer>
      <app-login-required-modal></app-login-required-modal>
      <app-toast></app-toast>
    </div>
  `,
  styles: []
})
export class App {
  private router = inject(Router);
  
  isDashboard = computed(() => {
    return this.router.url.includes('/dashboard');
  });
}

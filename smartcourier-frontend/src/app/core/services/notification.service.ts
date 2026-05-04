import { Injectable, signal } from '@angular/core';

export interface Notification {
  id: number;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
  timestamp: Date;
  read: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationsList = signal<Notification[]>([]);
  notifications = this.notificationsList.asReadonly();
  
  unreadCount = signal(0);

  addNotification(message: string, type: 'success' | 'info' | 'warning' | 'error' = 'info') {
    const newNotification: Notification = {
      id: Date.now(),
      message,
      type,
      timestamp: new Date(),
      read: false
    };
    
    this.notificationsList.update(current => [newNotification, ...current]);
    this.unreadCount.update(count => count + 1);
  }

  markAllAsRead() {
    this.notificationsList.update(notifications => 
      notifications.map(n => ({ ...n, read: true }))
    );
    this.unreadCount.set(0);
  }

  clearNotifications() {
    this.notificationsList.set([]);
    this.unreadCount.set(0);
  }
}

import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ModalService {
  private _showLoginModal = signal<boolean>(false);
  showLoginModal = this._showLoginModal.asReadonly();

  openLoginModal() {
    this._showLoginModal.set(true);
  }

  closeLoginModal() {
    this._showLoginModal.set(false);
  }
}

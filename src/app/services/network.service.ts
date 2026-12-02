import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class NetworkService {
  private online = new BehaviorSubject<boolean>(true);
  isOnline$ = this.online.asObservable();

  async estaEnLinea(): Promise<boolean> {
    return this.online.value;
  }
}
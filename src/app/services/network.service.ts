import { Injectable, NgZone, inject } from '@angular/core';
import { Network } from '@capacitor/network';
import type { ConnectionStatus } from '@capacitor/network';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class NetworkService {
  private zone = inject(NgZone);

  // Privado: solo este servicio puede cambiar el estado con .next()
  private online = new BehaviorSubject<boolean>(true);

  // Público: las páginas solo pueden escuchar, no modificar
  isOnline$ = this.online.asObservable();

  constructor() {
    void this.iniciar();
  }

  private async iniciar(): Promise<void> {
    // 1. getStatus(): "¿cómo está la red AHORA?" (al abrir la app)
    const status = await Network.getStatus();
    this.online.next(status.connected);

    // 2. addListener(): "avísame cada vez que CAMBIE" (tiempo real)
    await Network.addListener('networkStatusChange', (s: ConnectionStatus) => {
      // zone.run: el aviso viene del lado nativo (Android), fuera de Angular.
      // Esto le dice a Angular que actualice la pantalla.
      this.zone.run(() => this.online.next(s.connected));
    });
  }

  // Consulta puntual, para cuando Carlos necesite decidir si guardar offline
  async estaEnLinea(): Promise<boolean> {
    const status = await Network.getStatus();
    return status.connected;
  }
}
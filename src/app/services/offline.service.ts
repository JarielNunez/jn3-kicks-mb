import { Injectable } from '@angular/core';

import type { ReservaPendiente } from '../models/reserva-pendiente';

@Injectable({ providedIn: 'root' })
export class OfflineService {
  // Lo implementa Carlos con @ionic/storage-angular
  async guardarPendiente(_r: ReservaPendiente): Promise<void> {}
  async obtenerPendientes(): Promise<ReservaPendiente[]> { return []; }
  async limpiarPendientes(): Promise<void> {}
}
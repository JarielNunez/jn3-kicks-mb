import { Injectable, inject } from '@angular/core';
import { Storage } from '@ionic/storage-angular';

import type { ReservaPendiente } from '../models/reserva-pendiente';

// Clave con la que se guarda la cola en el almacenamiento local
const CLAVE = 'reservas_pendientes';

@Injectable({ providedIn: 'root' })
export class OfflineService {
  private storage = inject(Storage);
  private listo: Promise<Storage>;

  constructor() {
    // create() prepara la base de datos local (IndexedDB) antes de usarla
    this.listo = this.storage.create();
  }

  // Agrega una reserva a la cola de pendientes
  async guardarPendiente(r: ReservaPendiente): Promise<void> {
    await this.listo;
    const pendientes = await this.obtenerPendientes();
    pendientes.push(r);
    await this.storage.set(CLAVE, pendientes);
  }

  // Devuelve la cola; si está vacía, un arreglo vacío
  async obtenerPendientes(): Promise<ReservaPendiente[]> {
    await this.listo;
    return (await this.storage.get(CLAVE)) ?? [];
  }

  // Vacía la cola (solo se llama después de que el servidor responde OK)
  async limpiarPendientes(): Promise<void> {
    await this.listo;
    await this.storage.remove(CLAVE);
  }
}
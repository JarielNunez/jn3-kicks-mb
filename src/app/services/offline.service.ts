import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { ReservaPendiente } from '../models/reserva-pendiente';

const CLAVE = 'reservas_pendientes';

@Injectable({ providedIn: 'root' })
export class OfflineService {
  private listo: Promise<Storage>;

  constructor(private storage: Storage) {
    this.listo = this.storage.create();
  }

  async obtenerPendientes(): Promise<ReservaPendiente[]> {
    const db = await this.listo;
    return (await db.get(CLAVE)) ?? [];
  }

  async guardarPendiente(r: ReservaPendiente): Promise<void> {
    const db = await this.listo;
    const lista = await this.obtenerPendientes();
    lista.push(r);
    await db.set(CLAVE, lista);
  }

  async limpiarPendientes(): Promise<void> {
    const db = await this.listo;
    await db.set(CLAVE, []);
  }
}
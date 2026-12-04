import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { firstValueFrom } from 'rxjs';
import { distinctUntilChanged, filter } from 'rxjs/operators';

import { NetworkService } from './network.service';
import { OfflineService } from './offline.service';

// API de prueba: el proyecto aún no tiene backend propio
const API_URL = 'https://jsonplaceholder.typicode.com/posts';

@Injectable({ providedIn: 'root' })
export class SyncService {
  private http = inject(HttpClient);
  private network = inject(NetworkService);
  private offline = inject(OfflineService);
  private toast = inject(ToastController);

  // Evita que se ejecuten dos sincronizaciones al mismo tiempo
  private sincronizando = false;

  // Se llama una vez al abrir la app
  iniciar(): void {
    this.network.isOnline$
      .pipe(
        distinctUntilChanged(),     // solo reacciona si el estado CAMBIA
        filter((online) => online), // solo cuando hay conexión
      )
      .subscribe(() => void this.sincronizar());
  }

  async sincronizar(): Promise<void> {
    if (this.sincronizando) return;
    this.sincronizando = true;

    try {
      // 1. Leer la cola de pendientes
      const pendientes = await this.offline.obtenerPendientes();
      if (pendientes.length === 0) return;

      // 2. Enviar al servidor
      await firstValueFrom(this.http.post(API_URL, pendientes));

      // 3. Solo si el servidor respondió OK, vaciar la cola
      await this.offline.limpiarPendientes();
      await this.avisar(`${pendientes.length} reserva(s) sincronizada(s)`);
    } catch (error) {
      // Si falla, NO se borra nada: se reintenta en la próxima reconexión
      console.error('Error al sincronizar', error);
    } finally {
      this.sincronizando = false;
    }
  }

  private async avisar(mensaje: string): Promise<void> {
    const t = await this.toast.create({ message: mensaje, duration: 2500, color: 'success' });
    await t.present();
  }
}
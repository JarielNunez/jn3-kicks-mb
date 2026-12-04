import { CommonModule } from '@angular/common';
import { Component, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonBackButton,
  IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent,
  IonList, IonItem, IonLabel, IonNote, IonChip, IonFab, IonFabButton, IonIcon,
  IonButton, ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { calendar } from 'ionicons/icons';

import type { Producto } from '../../data/productos';
import { PRODUCTOS } from '../../data/productos';
import type { ReservaPendiente } from '../../models/reserva-pendiente';
import { NetworkService } from '../../services/network.service';
import { OfflineService } from '../../services/offline.service';

@Component({
  selector: 'app-detalle',
  templateUrl: './detalle.page.html',
  styleUrls: ['./detalle.page.scss'],
  imports: [
    CommonModule, RouterLink,
    IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonBackButton,
    IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent,
    IonList, IonItem, IonLabel, IonNote, IonChip, IonFab, IonFabButton, IonIcon,
    IonButton,
  ],
})
export class DetallePage {
  @Input() id = '';
  tallaElegida?: number;
  escala = 1;
  private distanciaInicial = 0;
  private escalaInicial = 1;

  // Servicios para el modo offline
  private network = inject(NetworkService);
  private offline = inject(OfflineService);
  private toast = inject(ToastController);

  constructor() {
    addIcons({ calendar });
  }

  get producto(): Producto | undefined {
    return PRODUCTOS.find((p) => p.id === Number(this.id));
  }

  private distancia(toques: TouchList): number {
    const dx = toques[0].clientX - toques[1].clientX;
    const dy = toques[0].clientY - toques[1].clientY;
    return Math.hypot(dx, dy);
  }

  inicioToque(ev: TouchEvent): void {
    if (ev.touches.length === 2) {
      this.distanciaInicial = this.distancia(ev.touches);
      this.escalaInicial = this.escala;
    }
  }

  moverToque(ev: TouchEvent): void {
    if (ev.touches.length === 2) {
      const nueva = this.escalaInicial * (this.distancia(ev.touches) / this.distanciaInicial);
      this.escala = Math.min(Math.max(nueva, 1), 4);
    }
  }

async reservarPorWhatsApp(p: Producto): Promise<void> {
    // Sin conexión: guardar la reserva localmente para sincronizarla después
    if (!(await this.network.estaEnLinea())) {
      const reserva: ReservaPendiente = {
        id: Date.now().toString(),
        productoId: p.id,
        nombre: p.nombre,
        talla: this.tallaElegida ?? 0,
        precio: p.precio,
        deposito: p.precio * 0.2,
        fecha: new Date().toISOString(),
      };
      await this.offline.guardarPendiente(reserva);
      await this.avisar('Estás sin conexión, tus datos se guardarán localmente', 'warning');
      return;
    }

    // Con conexión: flujo normal por WhatsApp
    const mensaje = `Hola, quiero reservar el ${p.nombre} talla ${this.tallaElegida} pagando el 20% de depósito (RD$ ${p.precio * 0.2}).`;
    window.open(`https://wa.me/18494100219?text=${encodeURIComponent(mensaje)}`, '_blank');
  }

  private async avisar(mensaje: string, color: string): Promise<void> {
    const t = await this.toast.create({ message: mensaje, duration: 3000, color });
    await t.present();
  }
}
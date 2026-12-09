import { Component, OnDestroy, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonMenuButton,
  IonButton, IonCard, IonCardHeader, IonCardTitle, IonCardContent,
  IonList, IonListHeader, IonItem, IonLabel, IonNote, IonSpinner, IonText,
} from '@ionic/angular';
import { BluetoothService } from '../../services/bluetooth.service';

@Component({
  selector: 'app-tienda-cercana',
  templateUrl: './tienda-cercana.page.html',
  styleUrls: ['./tienda-cercana.page.scss'],
  standalone: true,
  imports: [
    AsyncPipe, RouterLink,
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonMenuButton,
    IonButton, IonCard, IonCardHeader, IonCardTitle, IonCardContent,
    IonList, IonListHeader, IonItem, IonLabel, IonNote, IonSpinner, IonText,
  ],
})
export class TiendaCercanaPage implements OnDestroy {
  private bt = inject(BluetoothService);

  tienda$ = this.bt.tienda$;
  dispositivos$ = this.bt.dispositivos$;
  escaneando = false;
  error = '';

  async iniciarEscaneo(): Promise<void> {
    this.error = '';
    try {
      await this.bt.escanear();
      this.escaneando = true;
    } catch (e: unknown) {
      const mensaje = e instanceof Error ? e.message : '';
      this.error = mensaje === 'BLUETOOTH_APAGADO'
        ? 'Activa el Bluetooth para buscar la tienda.'
        : 'No se pudo escanear. Revisa los permisos de Bluetooth y ubicación.';
    }
  }

  async detenerEscaneo(): Promise<void> {
    await this.bt.detener();
    this.escaneando = false;
  }

  ionViewWillLeave(): void {
    this.detenerEscaneo();
  }

  ngOnDestroy(): void {
    this.bt.detener();
  }
}
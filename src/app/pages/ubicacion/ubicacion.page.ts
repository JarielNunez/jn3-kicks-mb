import { Component, NgZone, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton,
} from '@ionic/angular';
import { Geolocation } from '@capacitor/geolocation';
import { Motion } from '@capacitor/motion';
import { Capacitor } from '@capacitor/core';
import type { PluginListenerHandle } from '@capacitor/core';

@Component({
  selector: 'app-ubicacion',
  templateUrl: './ubicacion.page.html',
  styleUrls: ['./ubicacion.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton,
  ],
})
export class UbicacionPage implements OnDestroy {
  lat: number | null = null;
  lng: number | null = null;
  precision: number | null = null;
  cargando = false;
  error = '';

  x = 0; y = 0; z = 0;
  sensorActivo = false;
  sacudidas = 0;
  private ultimaSacudida = 0;
  private listener: PluginListenerHandle | null = null;

  constructor(private zone: NgZone) {}

  async obtenerUbicacion() {
    this.error = '';
    this.cargando = true;
    try {
      if (Capacitor.isNativePlatform()) {
        let permiso = await Geolocation.checkPermissions();
        if (permiso.location !== 'granted') {
          permiso = await Geolocation.requestPermissions();
        }
        if (permiso.location !== 'granted') {
          this.error = 'PERMISO DENEGADO: la app necesita acceso a tu ubicación. Actívalo en Ajustes > Aplicaciones > JN3 KICKS > Permisos.';
          return;
        }
      
      }
      const pos = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
      });
      this.lat = pos.coords.latitude;
      this.lng = pos.coords.longitude;
      this.precision = pos.coords.accuracy;
    } catch (e: any) {
      this.error = this.traducirError(e);
    } finally {
      this.cargando = false;
    }
  }

  private traducirError(e: any): string {
    const msg = String(e?.message ?? e).toLowerCase();
    if (msg.includes('denied') || msg.includes('permission')) {
      return 'PERMISO DENEGADO: la app necesita acceso a tu ubicación. Actívalo en Ajustes > Aplicaciones > JN3 KICKS > Permisos.';
    }
    if (msg.includes('not enabled') || msg.includes('disabled') || msg.includes('location services')) {
      return 'GPS DESACTIVADO: enciende la ubicación del teléfono y vuelve a intentar.';
    }
    if (msg.includes('timeout')) {
      return 'SIN SEÑAL GPS: no se pudo obtener tu posición a tiempo. Sal a un lugar abierto e intenta de nuevo.';
    }
    return 'Error al obtener la ubicación: ' + (e?.message ?? 'desconocido');
  }

  async iniciarSensor() {
    if (this.sensorActivo) return;
    this.listener = await Motion.addListener('accel', (ev) => {
      this.zone.run(() => {
        const a = ev.accelerationIncludingGravity;
        this.x = a.x; this.y = a.y; this.z = a.z;
        const fuerza = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z);
        if (fuerza > 25 && Date.now() - this.ultimaSacudida > 1000) {
          this.sacudidas++;
          this.ultimaSacudida = Date.now();
        }
      });
    });
    this.sensorActivo = true;
  }

  async detenerSensor() {
    await this.listener?.remove();
    this.listener = null;
    this.sensorActivo = false;
  }

  ionViewWillLeave() { this.detenerSensor(); }
  ngOnDestroy() { this.detenerSensor(); }
}
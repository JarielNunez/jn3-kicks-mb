import { Component, signal } from '@angular/core';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonMenuButton,
  IonCard, IonCardContent,
} from '@ionic/angular';
import * as L from 'leaflet';
import { Geolocation } from '@capacitor/geolocation';
import { Capacitor } from '@capacitor/core';

L.Icon.Default.mergeOptions({
 iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});
L.Icon.Default.imagePath = '';

@Component({
  selector: 'app-mapa',
  templateUrl: './mapa.page.html',
  styleUrls: ['./mapa.page.scss'],
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonMenuButton,
    IonCard, IonCardContent,
  ],
})
export class MapaPage {
  private mapa?: L.Map;
  private marcador?: L.Marker;
  private watchId?: string;

  lat = signal<number | null>(null);
  lng = signal<number | null>(null);
  precision = signal<number | null>(null);
  error = signal('');

  async ionViewDidEnter() {
    this.mapa = L.map('mapa').setView([18.4861, -69.9312], 15);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(this.mapa);

    setTimeout(() => this.mapa?.invalidateSize(), 200);

    await this.iniciarSeguimiento();
  }

  private async iniciarSeguimiento() {
    try {
       let permisos = await Geolocation.checkPermissions();
      if (permisos.location !== 'granted' && Capacitor.isNativePlatform()) {
        permisos = await Geolocation.requestPermissions();
      }
      if (permisos.location === 'denied') {
        this.error.set('Permiso de ubicación denegado. Actívalo en los ajustes del dispositivo.');
        return;
      }

      this.watchId = await Geolocation.watchPosition(
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
        (pos, err) => {
          if (err || !pos) {
            this.error.set('No hay señal de GPS. Verifica que la ubicación esté encendida.');
            return;
          }
          this.error.set('');
          this.actualizarPosicion(
            pos.coords.latitude,
            pos.coords.longitude,
            pos.coords.accuracy,
          );
        },
      );
    } catch (e) {
        console.error('Error de ubicación:', e);
      this.error.set('No se pudo iniciar la ubicación. Revisa permisos y GPS.');
    }
  }

  private actualizarPosicion(lat: number, lng: number, precision: number) {
    this.lat.set(lat);
    this.lng.set(lng);
    this.precision.set(precision);

    if (!this.mapa) return;
    const punto = L.latLng(lat, lng);

    if (!this.marcador) {
      this.marcador = L.marker(punto).addTo(this.mapa);
      this.mapa.setView(punto, 17);
    } else {
      this.marcador.setLatLng(punto);
      this.mapa.panTo(punto);
    }
  }

  async ionViewWillLeave() {
    if (this.watchId) {
      await Geolocation.clearWatch({ id: this.watchId });
      this.watchId = undefined;
    }
    this.mapa?.remove();
    this.mapa = undefined;
    this.marcador = undefined;
  }
}

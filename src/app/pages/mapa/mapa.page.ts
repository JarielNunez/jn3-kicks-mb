import { Component, inject, signal } from '@angular/core';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonMenuButton,
  IonCard, IonCardContent, IonButton, ToastController,
} from '@ionic/angular';
import * as L from 'leaflet';
import { Geolocation } from '@capacitor/geolocation';
import { Capacitor } from '@capacitor/core';
import { distanciaMetros } from '../../utils/haversine';

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});
L.Icon.Default.imagePath = '';

const RADIO = 100; // metros

@Component({
  selector: 'app-mapa',
  templateUrl: './mapa.page.html',
  styleUrls: ['./mapa.page.scss'],
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonMenuButton,
    IonCard, IonCardContent, IonButton,
  ],
})
export class MapaPage {
  private toastCtrl = inject(ToastController);

  private mapa?: L.Map;
  private marcador?: L.Marker;
  private circulo?: L.Circle;
  private watchId?: string;

  // Ubicación de la tienda (provisional; con el botón demo se fija a tu posición real)
  private tienda = { lat: 18.4861, lng: -69.9312 };

  lat = signal<number | null>(null);
  lng = signal<number | null>(null);
  precision = signal<number | null>(null);
  error = signal('');
  distancia = signal<number | null>(null);
  dentro = signal<boolean | null>(null);

  async ionViewDidEnter() {
    this.mapa = L.map('mapa').setView([this.tienda.lat, this.tienda.lng], 15);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(this.mapa);

    this.circulo = L.circle([this.tienda.lat, this.tienda.lng], {
      radius: RADIO,
      color: '#e11d2e',
      fillOpacity: 0.12,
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

    this.evaluarGeocerca(lat, lng);
  }

  private async evaluarGeocerca(lat: number, lng: number) {
    const d = distanciaMetros(lat, lng, this.tienda.lat, this.tienda.lng);
    this.distancia.set(d);

    const ahoraDentro = d <= RADIO;

    // Solo avisamos cuando el estado CAMBIA (entra o sale)
    if (this.dentro() !== ahoraDentro) {
      this.dentro.set(ahoraDentro);
      const toast = await this.toastCtrl.create({
        message: ahoraDentro
          ? 'Estás cerca de JN3 KICKS, pasa a retirar tu reserva'
          : 'Saliste de la zona de JN3 KICKS',
        duration: 3000,
        position: 'top',
      });
      await toast.present();
    }
  }

  // Modo demo: la tienda pasa a ser tu posición REAL actual
  fijarTiendaAqui() {
    const lat = this.lat();
    const lng = this.lng();
    if (lat === null || lng === null) return;

    this.tienda = { lat, lng };
    this.circulo?.setLatLng([lat, lng]);
    this.dentro.set(null); // fuerza a reevaluar y avisar
    this.evaluarGeocerca(lat, lng);
  }

  async ionViewWillLeave() {
    if (this.watchId) {
      await Geolocation.clearWatch({ id: this.watchId });
      this.watchId = undefined;
    }
    this.mapa?.remove();
    this.mapa = undefined;
    this.marcador = undefined;
    this.circulo = undefined;
  }
}

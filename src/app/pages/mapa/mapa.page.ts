import { Component } from '@angular/core';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonMenuButton,
} from '@ionic/angular';
import * as L from 'leaflet';

// Arregla los iconos rotos del marcador de Leaflet
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

@Component({
  selector: 'app-mapa',
  templateUrl: './mapa.page.html',
  styleUrls: ['./mapa.page.scss'],
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonMenuButton],
})
export class MapaPage {
  private mapa?: L.Map;

  ionViewDidEnter() {
    // Vista inicial provisional; el marcador real vendrá del GPS
    this.mapa = L.map('mapa').setView([18.4861, -69.9312], 15);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(this.mapa);

    setTimeout(() => this.mapa?.invalidateSize(), 200);
  }

  ionViewWillLeave() {
    this.mapa?.remove();
    this.mapa = undefined;
  }
}

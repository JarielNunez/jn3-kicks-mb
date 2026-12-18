import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  IonApp,
  IonSplitPane,
  IonMenu,
  IonContent,
  IonList,
  IonListHeader,
  IonNote,
  IonMenuToggle,
  IonItem,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonRouterLink,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  storefrontOutline, storefrontSharp,
  calendarOutline, calendarSharp,
  personOutline, personSharp,
  chatbubblesOutline, chatbubblesSharp,
  informationCircleOutline, informationCircleSharp,
    mapOutline, mapSharp,
  wifiOutline, cloudOfflineOutline,
} from 'ionicons/icons';

import { NetworkService } from './services/network.service';
import { SyncService } from './services/sync.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  imports: [
    AsyncPipe,
    RouterLink,
    RouterLinkActive,
    IonApp,
    IonSplitPane,
    IonMenu,
    IonContent,
    IonList,
    IonListHeader,
    IonNote,
    IonMenuToggle,
    IonItem,
    IonIcon,
    IonLabel,
    IonRouterLink,
    IonRouterOutlet,
  ],
})
export class AppComponent {
  // Servicio de red: el banner escucha su estado en tiempo real
  private network = inject(NetworkService);
  protected readonly online$ = this.network.isOnline$;

  protected readonly appPages = [
    { title: 'Catálogo', url: '/catalogo', icon: 'storefront' },
    { title: 'Mis reservas', url: '/reservas', icon: 'calendar' },
     { title: 'Mapa', url: '/mapa', icon: 'map' },
    { title: 'Perfil', url: '/folder/Perfil', icon: 'person' },
    { title: 'Contacto', url: '/folder/Contacto', icon: 'chatbubbles' },
    { title: 'Sobre JN3 KICKS', url: '/folder/Nosotros', icon: 'information-circle' },
    { title: 'Tienda cercana', url: '/tienda-cercana', icon: 'bluetooth' },
  ];

  constructor() {
    // Arranca el sincronizador: envía la cola cada vez que vuelve la conexión
    inject(SyncService).iniciar();

    addIcons({
      
      storefrontOutline, storefrontSharp,
      calendarOutline, calendarSharp,
      personOutline, personSharp,
      chatbubblesOutline, chatbubblesSharp,
      informationCircleOutline, informationCircleSharp,
      mapOutline, mapSharp,
      wifiOutline, cloudOfflineOutline,
    });
  }
} 
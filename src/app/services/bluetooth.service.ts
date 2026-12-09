import { Injectable, NgZone, inject } from '@angular/core';
import { BleClient } from '@capacitor-community/bluetooth-le';
import type { ScanResult } from '@capacitor-community/bluetooth-le';
import { BehaviorSubject } from 'rxjs';

export type NivelSenal = 'mostrador' | 'tienda' | 'lejos';

export interface DispositivoCercano {
  id: string;
  nombre: string;
  rssi: number;
}

export interface TiendaDetectada extends DispositivoCercano {
  nivel: NivelSenal;
}

@Injectable({ providedIn: 'root' })
export class BluetoothService {
  private readonly NOMBRE_TIENDA = 'JN3-TIENDA';
  private inicializado = false;
  private escaneando = false;
  private zone = inject(NgZone);

  private tiendaSubject = new BehaviorSubject<TiendaDetectada | null>(null);
  tienda$ = this.tiendaSubject.asObservable();

  private dispositivosSubject = new BehaviorSubject<DispositivoCercano[]>([]);
  dispositivos$ = this.dispositivosSubject.asObservable();

  private mapaDispositivos = new Map<string, DispositivoCercano>();

  // 1. Prepara el Bluetooth y pide permisos (solo la primera vez)
  async inicializar(): Promise<void> {
    if (this.inicializado) return;
    await BleClient.initialize();
    this.inicializado = true;
  }

  // 2. Empieza a escuchar anuncios BLE
  async escanear(): Promise<void> {
    await this.inicializar();

    const activo = await BleClient.isEnabled();
    if (!activo) throw new Error('BLUETOOTH_APAGADO');
    if (this.escaneando) return;

    this.mapaDispositivos.clear();
    this.dispositivosSubject.next([]);
    this.tiendaSubject.next(null);

    await BleClient.requestLEScan({ allowDuplicates: true }, (resultado: ScanResult) => {
      this.zone.run(() => this.procesarResultado(resultado));
    });
    this.escaneando = true;
  }

  // 3. Deja de escanear para ahorrar batería
  async detener(): Promise<void> {
    if (!this.escaneando) return;
    await BleClient.stopLEScan();
    this.escaneando = false;
  }

  // 4. Convierte el RSSI en un nivel de cercanía
  clasificarSenal(rssi: number): NivelSenal {
    if (rssi >= -60) {
      return 'mostrador';
    } else if (rssi >= -80) {
      return 'tienda';
    } else {
      return 'lejos';
    }
  }

  // Se ejecuta cada vez que llega un anuncio
  private procesarResultado(resultado: ScanResult): void {
    const nombre = resultado.localName ?? resultado.device.name;
    if (!nombre) return;

    const rssi = resultado.rssi ?? -100;
    const dispositivo: DispositivoCercano = {
      id: resultado.device.deviceId,
      nombre,
      rssi,
    };

    this.mapaDispositivos.set(dispositivo.id, dispositivo);
    this.dispositivosSubject.next(
      [...this.mapaDispositivos.values()].sort((a, b) => b.rssi - a.rssi)
    );

    if (nombre === this.NOMBRE_TIENDA) {
      this.tiendaSubject.next({ ...dispositivo, nivel: this.clasificarSenal(rssi) });
    }
  }
}
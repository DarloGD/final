import { Component, AfterViewInit, OnDestroy, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import * as L from 'leaflet';
import { AlumnosApi } from '../../Servicios/alumnos-api';
import {
  AlumnoGeolocalizado,
  ZonaMapa,
  ZonasMapaService,
} from '../../Servicios/zonas-mapa.service';

@Component({
  selector: 'app-mapa-page',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './mapa-page.html',
  styleUrl: './mapa-page.css',
})
export class MapaPage implements AfterViewInit, OnDestroy {
  private alumnosApi = inject(AlumnosApi);
  private zonasService = inject(ZonasMapaService);

  private map!: L.Map;
  private marker?: L.Marker;
  private capasZonas: Record<string, L.Polygon> = {};

  zonas: Record<string, ZonaMapa> = {};
  listaZonas: ZonaMapa[] = [];

  alumnos = signal<AlumnoGeolocalizado[]>([]);
  alumnoSeleccionado = signal<AlumnoGeolocalizado | null>(null);

  noControlBuscado = '';
  zonaSeleccionadaForm = '';

  ngAfterViewInit(): void {
    this.initMap();
    this.cargarAlumnos();
  }

  private initMap(): void {
    const pinIcon = L.divIcon({
      className: 'custom-pin-icon',
      html: `<svg xmlns="http://w3.org" viewBox="0 0 24 24" fill="#dc2626" width="36" height="36">
               <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/>
             </svg>`,
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [0, -34],
    });
    L.Marker.prototype.options.icon = pinIcon;

    this.map = L.map('map').setView([19.8235, -97.3535], 14);

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(this.map);

    // Dibujamos las zonas obtenidas desde ZonasMapaService
    this.zonas = this.zonasService.obtenerZonas();
    this.listaZonas = Object.values(this.zonas);

    Object.entries(this.zonas).forEach(([clave, zona]) => {
      const poligono = L.polygon(zona.coordenadas, {
        color: zona.color,
        fillColor: zona.color,
        fillOpacity: 0.22,
        weight: 2.5,
      }).addTo(this.map);

      poligono.bindPopup(`<b>Zona:</b> ${zona.nombre}`);
      this.capasZonas[clave] = poligono;
    });

    setTimeout(() => this.map.invalidateSize(), 150);
  }

  private cargarAlumnos(): void {
    this.alumnosApi.listar().subscribe({
      next: (datos) => {
        const geolocalizados = datos.map((a) => this.zonasService.geolocalizarAlumno(a));
        this.alumnos.set(geolocalizados);

        if (geolocalizados.length > 0) {
          this.noControlBuscado = geolocalizados[0].noControl;
          this.enfocarAlumno(geolocalizados[0]);
        }
      },
    });
  }

  seleccionarDesdeFormulario(): void {
    const encontrado = this.alumnos().find((a) => a.noControl === this.noControlBuscado);
    if (encontrado) {
      this.enfocarAlumno(encontrado);
    }
  }

  actualizarZonaAlumno(): void {
    const actual = this.alumnoSeleccionado();
    if (!actual || !this.zonaSeleccionadaForm) return;

    const actualizado = this.zonasService.reasignarZona(actual, this.zonaSeleccionadaForm);

    this.alumnos.update((lista) =>
      lista.map((a) => (a.noControl === actualizado.noControl ? actualizado : a))
    );

    this.enfocarAlumno(actualizado);
  }

  enfocarAlumno(alumno: AlumnoGeolocalizado): void {
    this.alumnoSeleccionado.set(alumno);
    this.noControlBuscado = alumno.noControl;
    this.zonaSeleccionadaForm = alumno.zonaClave;

    Object.entries(this.capasZonas).forEach(([clave, poligono]) => {
      const esSuZona = clave === alumno.zonaClave;
      poligono.setStyle({
        fillOpacity: esSuZona ? 0.45 : 0.15,
        weight: esSuZona ? 4 : 2,
      });
    });

    if (this.marker) {
      this.marker.remove();
    }

    const carrera = alumno.idCarreraNavigation?.nombreCarrera ?? `Carrera #${alumno.idCarrera}`;

    this.marker = L.marker([alumno.lat, alumno.lng]).addTo(this.map);
    this.marker
      .bindPopup(
        `<b>${alumno.nombre} ${alumno.apellidos}</b><br>
         No. Control: ${alumno.noControl}<br>
         Carrera: ${carrera}<br>
         Dirección: ${alumno.direccion || 'Sin dirección'}<br>
         Zona: ${alumno.zonaNombre}`
      )
      .openPopup();

    this.map.flyTo([alumno.lat, alumno.lng], 15, { duration: 1 });
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }
}

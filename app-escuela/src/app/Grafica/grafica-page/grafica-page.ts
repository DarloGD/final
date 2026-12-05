import { Component, OnInit, OnDestroy, inject, ElementRef, ViewChild, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { forkJoin } from 'rxjs';
import { Chart, registerables } from 'chart.js';
import { AlumnosApi } from '../../Servicios/alumnos-api';
import { CarrerasApi } from '../../Servicios/carreras-api';
import { Alumno } from '../../Modelos/alumno';
import { Carrera } from '../../Modelos/carrera';
import { mensajeError } from '../../Utils/errores';

Chart.register(...registerables);

@Component({
  selector: 'app-grafica-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './grafica-page.html',
  styleUrl: './grafica-page.css',
})
export class GraficaPage implements OnInit, OnDestroy {
  private servicioAlumnos = inject(AlumnosApi);
  private servicioCarreras = inject(CarrerasApi);
  private chart?: Chart;

  @ViewChild('graficaBarras') graficaCanvas!: ElementRef<HTMLCanvasElement>;

  error = signal('');
  cargando = signal(true);

  ngOnInit(): void {
    this.cargarDatosYGraficar();
  }

  private cargarDatosYGraficar(): void {
    // Cargamos alumnos y carreras al mismo tiempo desde la API
    forkJoin({
      alumnos: this.servicioAlumnos.listar(),
      carreras: this.servicioCarreras.listar(),
    }).subscribe({
      next: ({ alumnos, carreras }) => {
        this.cargando.set(false);
        this.error.set('');
        // Pequeño timeout para asegurar que el <canvas> ya esté visible en el DOM
        setTimeout(() => this.construirGrafica(alumnos, carreras), 0);
      },
      error: (e: HttpErrorResponse) => {
        this.cargando.set(false);
        this.error.set(mensajeError(e));
      },
    });
  }

  private construirGrafica(alumnos: Alumno[], carreras: Carrera[]): void {
    const ctx = this.graficaCanvas?.nativeElement.getContext('2d');
    if (!ctx) return;

    if (this.chart) {
      this.chart.destroy();
    }

    // 1. Etiquetas: clave o nombre de cada carrera + barra de Total
    const etiquetas = carreras.map((c) => c.clave || c.nombreCarrera);
    etiquetas.push('Total');

    // 2. Conteo: cuántos alumnos pertenecen a cada idCarrera
    const conteos = carreras.map(
      (c) => alumnos.filter((a) => a.idCarrera === c.id).length
    );
    conteos.push(alumnos.length);

    // 3. Paleta de colores (uno distinto por barra y verde para el Total)
    const paleta = ['#006cbf', '#ea580c', '#9333ea', '#0891b2', '#d97706', '#dc2626'];
    const colores = carreras.map((_, idx) => paleta[idx % paleta.length]);
    colores.push('#16a34a');

    this.chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: etiquetas,
        datasets: [
          {
            label: 'Cantidad de Alumnos',
            data: conteos,
            backgroundColor: colores,
            borderRadius: 6,
            barThickness: 55,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false,
          },
          title: {
            display: true,
            text: `Alumnos Registrados por Carrera (Total: ${alumnos.length})`,
            font: {
              size: 16,
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              stepSize: 1, // Evita decimales en el conteo de alumnos
            },
          },
        },
      },
    });
  }

  ngOnDestroy(): void {
    if (this.chart) {
      this.chart.destroy();
    }
  }
}

import { Component, inject, OnInit, signal } from '@angular/core';
import { AlumnosApi } from '../../Servicios/alumnos-api';
import { CarrerasApi } from '../../Servicios/carreras-api';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Carrera } from '../../Modelos/carrera';
import { Alumno } from '../../Modelos/alumno';
import { HttpErrorResponse } from '@angular/common/http';
import { mensajeError } from '../../Utils/errores';
import { Router } from '@angular/router';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-alumnos-page',
  styleUrl: './alumnos-page.css',
  templateUrl: './alumnos-page.html',
})
export class AlumnosPage implements OnInit {
  private servicioAlumnos = inject(AlumnosApi);
  private servicioCarreras = inject(CarrerasApi);
  private fb = inject(NonNullableFormBuilder);
  private router = inject(Router);

  alumnos = signal<Alumno[]>([]);
  carreras = signal<Carrera[]>([]);
  error = signal('');

  form = this.fb.group({
    noControl: ['', [Validators.required, Validators.maxLength(10)]],
    nombre: ['', [Validators.required, Validators.maxLength(100)]],
    apellidos: ['', [Validators.required, Validators.maxLength(200)]],
    correo: ['', [Validators.email]],
    semestre: [1, [Validators.required, Validators.min(1), Validators.max(12)]],
    idCarrera: [0, [Validators.required, Validators.min(1)]],
    direccion: ['', [Validators.maxLength(250)]],
  });

  ngOnInit(): void {
    this.servicioCarreras.listar().subscribe({
      next: (datos) => {
        this.carreras.set(datos);
      },
      error: (e: HttpErrorResponse) => this.error.set(mensajeError(e)),
    });
    this.cargarAlumnos();
  }

  guardar(): void {
    if (this.form.invalid) return;
    const datosAlumno = this.form.getRawValue();
    const alumno: Alumno = {
      ...datosAlumno,
      correro: datosAlumno.correo || null,
      direccion: datosAlumno.direccion || null,
    };

    this.servicioAlumnos.crear(alumno).subscribe({
      next: () => {
        this.form.reset();
        this.cargarAlumnos();
      },
      error: (e: HttpErrorResponse) => this.error.set(mensajeError(e)),
    });
  }

  cargarAlumnos(): void {
    this.servicioAlumnos.listar().subscribe({
      next: (datos) => {
        this.alumnos.set(datos);
        this.error.set('');
      },
      error: (e: HttpErrorResponse) => this.error.set(mensajeError(e)),
    });
  }

  eliminar(nc: string): void {
    this.servicioAlumnos.eliminar(nc).subscribe({
      next: () => this.cargarAlumnos(),
      error: (e: HttpErrorResponse) => this.error.set(mensajeError(e)),
    });
  }

  irAGrafica(): void {
    this.router.navigate(['/graficas']);
  }

  irAMapa(): void {
    this.router.navigate(['/mapa']);
  }
}

import { Routes } from '@angular/router';
import { AlumnosPage } from './Alumnos/alumnos-page/alumnos-page';
import { GraficaPage } from './Grafica/grafica-page/grafica-page';
import { MapaPage } from './Mapa/mapa-page/mapa-page';

export const routes: Routes = [
  { path: '', component: AlumnosPage },
  { path: 'graficas', component: GraficaPage },
  { path: 'mapa', component: MapaPage },
  { path: '**', redirectTo: '' }
];

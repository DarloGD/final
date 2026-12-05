import { Component, signal } from '@angular/core';
import { AlumnosPage } from './Alumnos/alumnos-page/alumnos-page';
//import { RouterOutlet } from '@angular/router';

@Component({
  imports: [AlumnosPage],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  
}

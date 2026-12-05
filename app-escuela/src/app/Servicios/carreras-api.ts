import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '../../environments/environment.development';
import { Observable } from 'rxjs';
import { Carrera } from '../Modelos/carrera';

@Service()
export class CarrerasApi {

    private http = inject(HttpClient);
    private url = `${environment.apiURL}/Carreras`;

    listar() : Observable<Carrera[]>{
        return this.http.get<Carrera[]>(this.url);
    }
}

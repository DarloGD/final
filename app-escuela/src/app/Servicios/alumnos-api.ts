import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '../../environments/environment.development';
import { Observable } from 'rxjs';
import { Alumno } from '../Modelos/alumno';

@Service()
export class AlumnosApi {
    private http = inject(HttpClient);
    private url = `${environment.apiURL}/Alumnos`;

      listar() : Observable<Alumno[]>{
        return this.http.get<Alumno[]>(`${this.url}/AlumnosConCarrera`);
    }


    crear(alumno : Alumno) : Observable<Alumno>{
        return this.http.post<Alumno>(this.url, alumno);
    }

    actualizar(nc: string, alumno : Alumno) : Observable<void>{
        return this.http.put<void>(`${this.url}?nc=${nc}`, alumno);
    }

    eliminar(nc : string) : Observable<void>{
        return this.http.delete<void>(`${this.url}?nc=${nc}`);
    }
}

    
import { Carrera } from "./carrera";

export interface Alumno {
    noControl: string;
    nombre: string;
    apellidos: string;
    correro: string | null;
    semestre: number;
    idCarrera: number;
    direccion?: string | null;
    idCarreraNavigation?: Carrera;
}

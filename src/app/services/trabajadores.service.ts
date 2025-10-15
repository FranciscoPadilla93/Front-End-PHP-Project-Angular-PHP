import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Trabajador } from '../models/trabajador.model';

@Injectable({
  providedIn: 'root'
})
export class TrabajadoresService {
  private apiUrl = 'http://localhost:8081/Galmex/BackEnd/Get_Trabajadores.php';
  private apiUrlCrear = 'http://localhost:8081/Galmex/BackEnd/Set_InsertTrabajadores.php';
  private apiUrlActualizar = 'http://localhost:8081/Galmex/BackEnd/Set_UpdateTrabajadores.php';
  private apiUrlEliminar = 'http://localhost:8081/Galmex/BackEnd/Set_DeleteTrabajadores.php';

  constructor(private http: HttpClient) { }
// Para PHP: apiUrl, apiUrlCrear, apiUrlActualizar, apiUrlEliminar

  // Este método hace la petición GET a tu API de PHP, 
  getTrabajadores(): Observable<Trabajador[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  // Nuevo método para CREAR
    crearTrabajador(trabajador: Trabajador): Observable<any> {
        // La función post envía los datos como JSON
        return this.http.post<any>(this.apiUrlCrear, trabajador);
    }

    // Nuevo método para ACTUALIZAR
    actualizarTrabajador(trabajador: Trabajador): Observable<any> {
        // Usamos el método PUT de HttpClient y enviamos el objeto trabajador
        return this.http.put<any>(this.apiUrlActualizar, trabajador);
    }

     // Nuevo método para ELIMINAR
    eliminarTrabajador(id: number): Observable<any> {
        // Para enviar datos en un método DELETE, usamos la opción 'body'
        return this.http.request('delete', this.apiUrlEliminar, { body: { idTrabajador: id } });
    }
}
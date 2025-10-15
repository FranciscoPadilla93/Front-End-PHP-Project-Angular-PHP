import { Component, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TrabajadoresService } from './services/trabajadores.service'; //Mi servicio de trabajadores
import { CommonModule } from '@angular/common'; // Necesario para *ngIf y *ngFor
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Trabajador } from './models/trabajador.model';

// Nuevos Imports de Angular Material
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    CommonModule,
    ReactiveFormsModule,
    MatToolbarModule,
    MatTableModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule,
    MatIconModule
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})

export class App implements OnInit {
  protected readonly title = signal('crud-trabajadores');

  trabajadores: Trabajador[] = [];

  // Objeto para manejar los datos del formulario
  nuevoTrabajador: any = { Nombre: '', Apellido: '', Email: '' };

  mensajeExito: string = '';

  trabajadorSeleccionado: Trabajador | null = null; // Guarda el objeto trabajador en edición

  trabajadorForm !: FormGroup;
  // formEdicion! : FormGroup;
  // Nueva variable para saber si estamos editando o creando
  estaEditando: boolean = false;

  // Trabajador actual (solo se usa para guardar temporalmente el ID, etc.)
  trabajadorActual: Trabajador | null = null;

  // Define las columnas que se mostrarán en la Mat-Table (¡orden y nombres!)
  displayedColumns: string[] = ['idTrabajador', 'Nombre', 'Apellido', 'Email', 'Acciones'];

  constructor(
    private trabajadoresService: TrabajadoresService,
    private fb: FormBuilder
  ) { }

  ngOnInit(): void {
    this.inicializarFormularios();
    this.cargarTrabajadores();
  }

  inicializarFormularios(): void {
    this.trabajadorForm = this.fb.group({
      Nombre: ['', Validators.required],
      Apellido: [''], // El apellido no es requerido
      Email: ['', [Validators.required, Validators.email]] // Email debe tener formato de email
    });
  }

  cargarTrabajadores(): void {
    this.trabajadoresService.getTrabajadores()
      .subscribe(data => {
        this.trabajadores = data;
        console.log('Datos cargados exitosamente:', this.trabajadores);
      }, error => {
        console.error('Error al obtener trabajadores:', error);
      });
  }

  seleccionarTrabajador(trabajador: Trabajador): void {
    this.estaEditando = true; // Activar modo Edición
    this.trabajadorActual = trabajador; // Guardar el ID del trabajador

    // Cargar los valores del trabajador en el FormGroup único
    this.trabajadorForm.setValue({
      Nombre: trabajador.Nombre,
      Apellido: trabajador.Apellido,
      Email: trabajador.Email
    });
  }


  // Función que se activa al hacer clic en Eliminar
  eliminarTrabajador(id: number): void {
    if (confirm('¿Estás seguro de que quieres eliminar este trabajador?')) {
      this.trabajadoresService.eliminarTrabajador(id)
        .subscribe(response => {
          this.mensajeExito = response.message;
          this.cargarTrabajadores(); // Recarga la lista
        }, error => {
          this.mensajeExito = 'Error al eliminar. Revisa la consola.';
          console.error('Error al eliminar:', error);
        });
    }
  }

  procesarFormulario(): void {
    if (this.trabajadorForm.invalid) {
      this.trabajadorForm.markAllAsTouched();
      return;
    }

    const trabajador: Trabajador = this.trabajadorForm.value;
    let observable: Observable<any>;

    if (this.estaEditando) {
      // Modo EDICIÓN: Agregar el ID y llamar a UPDATE
      trabajador.idTrabajador = this.trabajadorActual!.idTrabajador;
      observable = this.trabajadoresService.actualizarTrabajador(trabajador);
    } else {
      // Modo CREACIÓN: Llamar a CREATE
      observable = this.trabajadoresService.crearTrabajador(trabajador);
    }

    observable.subscribe(response => {
      this.mensajeExito = response.message;
      this.cancelarEdicion(); // Usamos esta función para limpiar y salir del modo edición
      this.trabajadorForm.reset(); // Limpia el formulario
      // this.resetearFormulario();
      this.cargarTrabajadores();
      
    }, error => {
      // ... manejo de errores
    });
  }

  cancelarEdicion(): void {
    this.estaEditando = false;
    this.trabajadorActual = null;
    this.trabajadorForm.reset(); // Limpia el formulario al cancelar
  }

  resetearFormulario(): void {
    // 1. Limpia los valores de los inputs y establece los valores iniciales
    this.trabajadorForm.reset({
      Nombre: '',
      Apellido: '',
      Email: ''
    });
    
    // 2. ITERAR sobre cada control para forzar la limpieza del estado 'touched' y 'dirty'.
    // Esto es más agresivo y funciona mejor con Angular Material.
    Object.keys(this.trabajadorForm.controls).forEach(key => {
        this.trabajadorForm.get(key)!.markAsUntouched();
        this.trabajadorForm.get(key)!.markAsPristine();
    });

    // 3. Limpieza de variables de estado
    this.estaEditando = false;
    this.mensajeExito = ''; // Limpia el mensaje de éxito

    // 4. Llama a updateValueAndValidity al final
    this.trabajadorForm.updateValueAndValidity(); 
  }
}

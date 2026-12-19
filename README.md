# Patitas Motor

Motor de historiales clínicos para la veterinaria **Patitas**, desarrollado por **Nodo Digital**. Versión **v0.2**.

## ¿Qué es el proyecto?

La veterinaria llevaba las atenciones de sus mascotas en hojas de papel, como una lista. El problema: cuando una hoja se perdía, se perdía la referencia a las siguientes y el historial quedaba incompleto.

Patitas Motor resuelve esto con un sistema que guarda el historial de cada mascota como una **lista enlazada**: cada atención es un nodo que apunta a la siguiente, en orden cronológico. Cada atención registra `fecha`, `motivo`, `veterinario` y `costo`.

El sistema permite:

- Registrar atenciones por mascota.
- Ver el historial completo de cada mascota.
- Calcular el número de atenciones y el costo total.
- Consultar la última vacunación de cada mascota (o "sin registro").
- Gestionar la sala de espera con una **cola** de turnos y prioridad para las urgencias.
- **Deshacer y rehacer** los cambios del recepcionista con dos pilas.
- Simular una mañana completa de atención: llegadas, orden de atención, tiempos de espera, corrección de un error con deshacer y reporte final.

## Cómo ejecutarlo

Requisitos: tener [Node.js](https://nodejs.org) instalado. No hay dependencias que instalar.

```bash
# Clonar el repositorio y entrar a la carpeta
cd patitas-motor

# Reporte de historiales de todas las mascotas
node src/reporte.js

# Simulación de la mañana del sábado (colas, historial y deshacer)
node src/simulacion.js

# Ejecutar las pruebas
node pruebas/nodos.js
node pruebas/lista.js
node pruebas/cola.js      # tarda unos segundos: compara con Array.shift() sobre 100.000 turnos
node pruebas/editor.js
```

Todos los comandos se ejecutan desde la raíz del proyecto.

### Qué hace la simulación

`node src/simulacion.js` recorre la mañana del sábado minuto a minuto:

1. Registra las llegadas a medida que ocurren y atiende primero las urgencias (cada atención dura 20 minutos).
2. Cada atención terminada se guarda en el historial de la mascota a través del `Editor`.
3. Simula un error (una atención registrada en la mascota equivocada), lo detecta y lo corrige con `deshacer`.
4. Muestra el reporte (hora de llegada, hora de atención y minutos de espera), los promedios de urgencias y generales, y el historial actualizado de cada mascota.
5. Comprueba que llamar al siguiente con la sala vacía muestra un mensaje y no falla.

## Estructura del proyecto

```
patitas-motor/
├── src/
│   ├── Nodo.js              # Clase Nodo
│   ├── ListaEnlazada.js     # Clase ListaEnlazada
│   ├── RegistroClinico.js   # Historiales por mascota
│   ├── Cola.js              # Cola FIFO con nodos
│   ├── Pila.js              # Pila LIFO con nodos
│   ├── Recepcion.js         # Dos colas: urgencias y generales
│   ├── Editor.js            # Registro con deshacer y rehacer
│   ├── reporte.js           # Carga los datos y muestra el reporte
│   └── simulacion.js        # Simulación de la mañana
├── pruebas/                 # Pruebas de cada estructura
│   ├── nodos.js
│   ├── lista.js
│   ├── cola.js
│   └── editor.js
├── bitacora.md              # Diagramas, trazas, complejidad y decisiones
└── README.md
```

## Estructuras de datos

| Estructura        | Principio | Uso en Patitas |
|-------------------|-----------|----------------|
| `Nodo`            | Secuencial (pieza base) | Guarda una atención y apunta a la siguiente |
| `ListaEnlazada`   | Secuencial | Historial de atenciones de una mascota |
| `RegistroClinico` | Secuencial, indexada por nombre | Un historial por mascota |
| `Cola`            | FIFO | Sala de espera |
| `Pila`            | LIFO | Acciones para deshacer y rehacer |
| `Recepcion`       | Dos colas con prioridad | Urgencias antes que consultas generales |
| `Editor`          | Dos pilas sobre `RegistroClinico` | Deshacer y rehacer cambios |

La tabla con las complejidades de cada operación está en [`bitacora.md`](./bitacora.md) (MiniReto 8).

### `Nodo`
Guarda un `dato` (la atención) y una referencia `siguiente` al nodo que le sigue (`null` si es el último).

### `ListaEnlazada`
Lista simplemente enlazada con las referencias `cabeza` (primer nodo) y `cola` (último nodo) y el contador `tamanio`.

| Método                              | Qué hace                                             |
|-------------------------------------|------------------------------------------------------|
| `agregarAlFinal(dato)`              | Agrega al final (O(1))                               |
| `agregarAlInicio(dato)`             | Agrega al inicio (O(1))                              |
| `insertarDespuesDe(condicion, dato)`| Inserta después del primer nodo que cumpla           |
| `buscar(condicion)`                 | Devuelve el primer dato que cumple, o `null`         |
| `eliminar(condicion)`               | Elimina el primer nodo que cumple y devuelve su dato |
| `recorrer(callback)`                | Ejecuta una función por cada dato                    |
| `aArreglo()`                        | Devuelve los datos en un arreglo                     |
| `estaVacia()`                       | `true` si no tiene nodos                             |
| `obtenerTamanio()`                  | Cantidad de nodos                                    |

### `RegistroClinico`
Guarda un historial (`ListaEnlazada`) por mascota usando un `Map`, donde la clave es el nombre de la mascota.

| Método                                | Qué hace                                                       |
|---------------------------------------|----------------------------------------------------------------|
| `registrarAtencion(mascota, atencion)`| Crea el historial si no existe y agrega la atención al final   |

### `Cola`
Cola FIFO con las referencias `frente` y `final` y el contador `cantidad`. Reutiliza `Nodo`.

| Método          | Qué hace                                                          |
|-----------------|-------------------------------------------------------------------|
| `encolar(dato)` | Agrega al final (O(1))                                            |
| `desencolar()`  | Saca el del frente y lo devuelve; `null` si está vacía (O(1))     |
| `verFrente()`   | Devuelve el del frente sin sacarlo, o `null`                      |
| `estaVacia()`   | `true` si no hay elementos                                        |
| `tamanio()`     | Cantidad de elementos                                             |

### `Pila`
Pila LIFO con la referencia `tope` y el contador `cantidad`. Reutiliza `Nodo`. Todas sus operaciones son O(1).

| Método         | Qué hace                                                       |
|----------------|----------------------------------------------------------------|
| `apilar(dato)` | Agrega encima de la pila                                       |
| `desapilar()`  | Saca el tope y lo devuelve; `null` si está vacía               |
| `verTope()`    | Devuelve el tope sin sacarlo, o `null`                         |
| `estaVacia()`  | `true` si no hay elementos                                     |
| `tamanio()`    | Cantidad de elementos                                          |
| `vaciar()`     | Elimina todos los elementos                                    |

### `Recepcion`
Sala de espera con dos `Cola`: `urgencias` y `generales`.

| Método                   | Qué hace                                                                                  |
|--------------------------|-------------------------------------------------------------------------------------------|
| `registrarLlegada(turno)`| Manda el turno a la cola de urgencias o a la de generales según su `tipo`                 |
| `llamarSiguiente()`      | Atiende primero las urgencias y luego las generales; con la sala vacía muestra un mensaje y devuelve `null` |
| `estaVacia()`            | `true` si no hay nadie esperando                                                          |

### `Editor`
Envuelve a `RegistroClinico` con dos pilas (`pilaDeshacer` y `pilaRehacer`). Cada acción se guarda con lo necesario para revertirla; una acción nueva vacía la pila de rehacer.

| Método                          | Qué hace                                                            |
|---------------------------------|---------------------------------------------------------------------|
| `agregar(mascota, atencion)`    | Registra una atención y guarda la acción                            |
| `eliminar(mascota, condicion)`  | Elimina una atención y guarda la acción (con la atención anterior)  |
| `deshacer()`                    | Revierte la última acción; `false` si no hay nada que deshacer      |
| `rehacer()`                     | Vuelve a aplicar la última acción deshecha; `false` si no hay nada  |

## Más documentación

En [`bitacora.md`](./bitacora.md) están los diagramas de nodos y flechas, las trazas de colas y pilas, el cálculo manual de la simulación, el análisis de complejidad, la comparación entre estructuras y la tabla de estructuras del motor.

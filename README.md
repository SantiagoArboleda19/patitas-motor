# Patitas Motor

Motor de historiales clínicos y recepción para la veterinaria **Patitas**, desarrollado por **Nodo Digital**. Versión **v1.0**.

## ¿Qué es el proyecto?

La veterinaria llevaba las atenciones de sus mascotas en hojas de papel, como una lista. El problema: cuando una hoja se perdía, se perdía la referencia a las siguientes y el historial quedaba incompleto.

Patitas Motor resuelve esto guardando el historial de cada mascota como una **lista enlazada**: cada atención es un nodo que apunta a la siguiente, en orden cronológico. Cada atención registra `fecha`, `motivo`, `veterinario` y `costo`.

El motor está hecho solo con JavaScript y estructuras de datos construidas desde cero (sin arreglos ni librerías para los historiales, las colas ni las pilas), como ejercicio de diseño de estructuras.

## Qué puede hacer

- Registrar atenciones por mascota y ver su historial completo, con el número de atenciones y el costo total.
- Consultar la última vacunación de cada mascota (o "sin registro").
- Gestionar la **sala de espera** con una cola de turnos: las urgencias se atienden antes que las consultas generales, y dentro de cada tipo se respeta el orden de llegada.
- **Deshacer y rehacer** los cambios del recepcionista con dos pilas.
- Simular una mañana completa de atención, con tiempos de espera y promedios.
- Navegar el **catálogo de servicios** (categorías dentro de categorías): contar servicios, listarlos con su jerarquía, calcular su profundidad, buscar un servicio con su ruta y calcular el precio de un paquete con descuento.

## Cómo ejecutarlo

Requisitos: tener [Node.js](https://nodejs.org) instalado. No hay dependencias que instalar.

```bash
# Clonar el repositorio y entrar a la carpeta
git clone <url-del-repositorio>
cd patitas-motor

# Demostración completa del motor (cinco secciones)
node demo.js

# Todas las pruebas, con OK o FALLA
node pruebas/todo.js
```

Todos los comandos se ejecutan desde la raíz del proyecto.

### La demostración (`node demo.js`)

Muestra, en este orden:

1. **Catálogo de servicios**, con su jerarquía, el total de servicios y los niveles.
2. **Simulación de la mañana** con urgencias: hora de llegada, hora de atención y minutos de espera de cada mascota, más los promedios.
3. **Corrección con deshacer y rehacer**: un error (una atención registrada en la mascota equivocada) que se detecta y se corrige.
4. **Historiales finales** de las mascotas atendidas.
5. **Búsqueda de un servicio**: su ruta completa y el precio del paquete de su categoría.

### Las pruebas (`node pruebas/todo.js`)

Verifica al menos un caso normal y un caso borde de cada estructura y muestra `OK` o `FALLA` en cada línea. Termina con `TODAS LAS PRUEBAS OK` si todo está bien.

### Otros comandos

```bash
node src/dominio/reporte.js       # Reporte de historiales de todas las mascotas
node src/dominio/simulacion.js    # Simulación de la mañana (versión completa)
node src/dominio/catalogo.js      # Catálogo, y el efecto de agregar una subcategoría

# Pruebas individuales de cada MiniReto
node pruebas/nodos.js
node pruebas/lista.js
node pruebas/cola.js              # tarda unos segundos: compara con Array.shift() sobre 100.000 turnos
node pruebas/editor.js
node pruebas/catalogo.js
node pruebas/recursivo.js
```

## Estructura del proyecto

```
patitas-motor/
├── demo.js                    # Demostración completa
├── src/
│   ├── estructuras/           # Estructuras de datos genéricas
│   │   ├── Nodo.js
│   │   ├── ListaEnlazada.js
│   │   ├── Cola.js
│   │   └── Pila.js
│   └── dominio/               # Lo específico de Patitas
│       ├── RegistroClinico.js # Historiales por mascota
│       ├── Recepcion.js       # Dos colas: urgencias y generales
│       ├── Editor.js          # Registro con deshacer y rehacer
│       ├── catalogo.js        # Catálogo de servicios y funciones recursivas
│       ├── reporte.js         # Datos de las atenciones y reporte
│       └── simulacion.js      # Simulación de la mañana
├── pruebas/                   # Pruebas (todo.js reúne todas)
├── bitacora.md                # Diagramas, trazas, complejidad y decisiones
└── README.md
```

`dominio/` usa a `estructuras/`, pero `estructuras/` no usa a `dominio/`. Por eso `Nodo`, `ListaEnlazada`, `Cola` y `Pila` se pueden reutilizar en otro proyecto sin tocarlos.

## Estructuras de datos

| Estructura        | Principio | Uso en Patitas |
|-------------------|-----------|----------------|
| `Nodo`            | Secuencial (pieza base) | Guarda una atención y apunta a la siguiente |
| `ListaEnlazada`   | Secuencial | Historial de atenciones de una mascota |
| `Cola`            | FIFO | Sala de espera |
| `Pila`            | LIFO | Acciones para deshacer y rehacer |
| `RegistroClinico` | Indexada por nombre (`Map`) | Un historial por mascota |
| `Recepcion`       | Dos colas con prioridad | Urgencias antes que consultas generales |
| `Editor`          | Dos pilas sobre `RegistroClinico` | Deshacer y rehacer cambios |
| Catálogo          | Árbol (recursión) | Categorías dentro de categorías, con servicios |

### `Nodo`
Guarda un `dato` (la atención) y una referencia `siguiente` al nodo que le sigue (`null` si es el último).

### `ListaEnlazada`
Lista simplemente enlazada con las referencias `cabeza` (primer nodo) y `cola` (último nodo) y el contador `tamanio`.

| Método                              | Qué hace                                             |
|-------------------------------------|------------------------------------------------------|
| `agregarAlFinal(dato)`              | Agrega al final                                      |
| `agregarAlInicio(dato)`             | Agrega al inicio                                     |
| `insertarDespuesDe(condicion, dato)`| Inserta después del primer nodo que cumpla           |
| `buscar(condicion)`                 | Devuelve el primer dato que cumple, o `null`         |
| `eliminar(condicion)`               | Elimina el primer nodo que cumple y devuelve su dato |
| `recorrer(callback)`                | Ejecuta una función por cada dato                    |
| `aArreglo()`                        | Devuelve los datos en un arreglo                     |
| `estaVacia()`                       | `true` si no tiene nodos                             |
| `obtenerTamanio()`                  | Cantidad de nodos                                    |
| `tamanioRecursivo()`, `costoTotalRecursivo()`, `buscarRecursivo(condicion)`, `imprimirAlReves()` | Versiones recursivas (ver la bitácora, MiniReto 11) |

### `Cola`
Cola FIFO con las referencias `frente` y `final` y el contador `cantidad`. Reutiliza `Nodo`.

| Método          | Qué hace                                                      |
|-----------------|---------------------------------------------------------------|
| `encolar(dato)` | Agrega al final                                               |
| `desencolar()`  | Saca el del frente y lo devuelve; `null` si está vacía        |
| `verFrente()`   | Devuelve el del frente sin sacarlo, o `null`                  |
| `estaVacia()`   | `true` si no hay elementos                                    |
| `tamanio()`     | Cantidad de elementos                                         |

### `Pila`
Pila LIFO con la referencia `tope` y el contador `cantidad`. Reutiliza `Nodo`.

| Método         | Qué hace                                                       |
|----------------|----------------------------------------------------------------|
| `apilar(dato)` | Agrega encima de la pila                                       |
| `desapilar()`  | Saca el tope y lo devuelve; `null` si está vacía               |
| `verTope()`    | Devuelve el tope sin sacarlo, o `null`                         |
| `estaVacia()`  | `true` si no hay elementos                                     |
| `tamanio()`    | Cantidad de elementos                                          |
| `vaciar()`     | Elimina todos los elementos                                    |

### `RegistroClinico`
Guarda un historial (`ListaEnlazada`) por mascota usando un `Map`, donde la clave es el nombre de la mascota.

| Método                                | Qué hace                                                       |
|---------------------------------------|----------------------------------------------------------------|
| `registrarAtencion(mascota, atencion)`| Crea el historial si no existe y agrega la atención al final   |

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

### Catálogo de servicios (`catalogo.js`)
Cada categoría tiene `nombre`, una lista de `servicios` (con `nombre` y `precio`) y una lista de `subcategorias` con la misma forma. Las funciones son recursivas.

| Función                                | Qué hace                                                              |
|----------------------------------------|-----------------------------------------------------------------------|
| `contarServicios(categoria)`           | Cuenta los servicios de la categoría y de todas sus subcategorías     |
| `listarCatalogo(categoria, nivel)`     | Imprime el catálogo con sangría según el nivel                        |
| `profundidad(categoria)`               | Devuelve cuántos niveles tiene                                        |
| `buscarServicio(categoria, nombre)`    | Devuelve el servicio o `null` (se detiene al encontrarlo)             |
| `rutaDeServicio(categoria, nombre)`    | Devuelve la ruta completa, por ejemplo `["Patitas", "Cirugías", "Esterilización", "Gata"]`, o `null` |
| `precioPaquete(categoria)`             | Suma todos los servicios de la categoría y aplica 10 % de descuento una sola vez |
| `serviciosEnRango(categoria, min, max)`| Devuelve los servicios con precio entre `min` y `max`                 |

## Tabla de complejidad

n = cantidad de elementos de la estructura. En el catálogo, n = cantidad de categorías y servicios.

| Estructura        | Operación                                                          | Complejidad |
|-------------------|--------------------------------------------------------------------|-------------|
| `Nodo`            | Crear un nodo                                                      | O(1)        |
| `ListaEnlazada`   | `agregarAlFinal`, `agregarAlInicio`                                | O(1)        |
|                   | `eliminar` de la cabeza, `estaVacia`, `obtenerTamanio`             | O(1)        |
|                   | `buscar`, `insertarDespuesDe`, `eliminar` (intermedio o cola)      | O(n)        |
|                   | `recorrer`, `aArreglo`                                             | O(n)        |
|                   | Versiones recursivas (tiempo / memoria en la pila)                 | O(n) / O(n) |
| `Cola`            | `encolar`, `desencolar`, `verFrente`, `estaVacia`, `tamanio`       | O(1)        |
| `Pila`            | `apilar`, `desapilar`, `verTope`, `estaVacia`, `tamanio`, `vaciar` | O(1)        |
| `RegistroClinico` | `registrarAtencion`                                                | O(1)        |
| `Recepcion`       | `registrarLlegada`, `llamarSiguiente`, `estaVacia`                 | O(1)        |
| `Editor`          | `agregar`                                                          | O(1)        |
|                   | `eliminar`, `deshacer`, `rehacer` (peor caso: hay que buscar el nodo) | O(n)     |
| Catálogo          | `contarServicios`, `listarCatalogo`, `profundidad`, `buscarServicio`, `rutaDeServicio`, `precioPaquete`, `serviciosEnRango` | O(n) |

En el catálogo, la memoria de la recursión es O(h), con h = niveles del catálogo (la pila de llamadas solo crece con la profundidad, no con el total). En las versiones recursivas de la lista, la memoria es O(n) y se desborda con listas muy largas (`RangeError`), por eso las versiones oficiales para contar, sumar y buscar son las iterativas. El análisis completo está en la bitácora.

## Para continuar el proyecto

- **No hay dependencias.** Todo corre con Node.js, sin `npm install`.
- **Las pruebas son manuales y automatizadas:** cada una imprime resultados con `console.log` y `pruebas/todo.js` las reúne con `OK` o `FALLA`. Si agrega una estructura o un método, agregue un caso normal y un caso borde a `pruebas/todo.js`.
- **Respete la dirección de las dependencias:** `dominio/` usa a `estructuras/`, no al revés.
- **Cada archivo que se ejecuta directamente** (`reporte.js`, `simulacion.js`, `catalogo.js`) solo muestra su demostración cuando se corre con `node`, no cuando otro archivo lo importa (se usa `require.main === module`).
- **Documente las decisiones** en `bitacora.md`: diagramas, trazas, complejidad y por qué se eligió cada estructura.
- **Commits:** un commit por cambio, con mensajes descriptivos (`feat:`, `fix:`, `docs:`, `test:`).

## Más documentación

En [`bitacora.md`](./bitacora.md) están los diagramas de nodos y flechas, las trazas de colas, pilas y recursión, el cálculo manual de la simulación, el análisis de complejidad, la comparación entre estructuras, el resumen de los 12 MiniRetos y la estructura elegida para cada problema.

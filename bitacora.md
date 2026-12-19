# Bitácora

## MINIRETO1 - Diagrama de nodos y flechas

Los tres nodos de Lola, enlazados en orden cronológico:

```text
cabeza
  │
  ▼
┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│ dato: Vacunación │    │ dato: Control    │    │ dato: Limpieza   │
│       (02/02)    │    │       de peso    │    │       dental     │
│                  │    │       (15/03)    │    │       (20/05)    │
│ siguiente ───────┼───►│ siguiente ───────┼───►│ siguiente: null  │
└──────────────────┘    └──────────────────┘    └──────────────────┘
       nodo1                   nodo2                   nodo3
```

Recorrido: se empieza en `cabeza` y se avanza de `siguiente` en `siguiente`
hasta llegar a `null`. Se visitan los 3 nodos.

## Perdiendo un enlace a propósito

Se asigna `null` al `siguiente` del primer nodo:

```js
cabeza.siguiente = null;
```

```text
cabeza
  │
  ▼
┌──────────────────┐
│ dato: Vacunación │
│ siguiente: null  │
└──────────────────┘

┌──────────────────┐    ┌──────────────────┐
│ dato: Control    │    │ dato: Limpieza   │
│ siguiente ───────┼───►│ siguiente: null  │
└──────────────────┘    └──────────────────┘
   nodo2 (suelto)          nodo3 (suelto)
```

### ¿Qué ocurre con el recorrido?

El recorrido empieza en `cabeza`, visita la vacunación, ve que `siguiente`
es `null` y se detiene. Solo se visita **1 nodo** en vez de 3.

### ¿Por qué?

La única forma de llegar al nodo 2 era la flecha `nodo1.siguiente`. Al
reemplazarla por `null`, nadie en la cadena apunta al nodo 2, y como el nodo 3
solo era accesible a través del nodo 2, también se pierde. Los nodos 2 y 3
siguen conectados entre sí, pero ya son **inalcanzables** desde `cabeza`.
Como ninguna variable los referencia, JavaScript los libera de la memoria
automáticamente (recolector de basura).

Conclusión: en una lista enlazada, cada flecha es el único camino hacia lo que
viene después. Perder un enlace significa perder todo lo que estaba detrás.

## MINIRETO2 - Referencias que cambian al agregar

En todos los casos `tamanio` aumenta en 1.

### 1. Lista vacía: agregarAlFinal(A) y agregarAlInicio(A)

Es igual en ambos métodos: el nodo nuevo es a la vez el primero y el último.

```text
Antes:   cabeza → null     cola → null
Después: cabeza → [A | null]
         cola   → [A | null]     (misma caja)
```

Cambian: `cabeza` y `cola`.

### 2. Lista con un nodo [A]: agregarAlInicio(B)

```text
Antes:   cabeza → [A | null]
         cola   → [A | null]

Después: cabeza → [B | ──→ [A | null]
                              ↑ cola (no cambió)
```

1. `nuevo.siguiente = cabeza` (B apunta a A)
2. `cabeza = nuevo`

Cambian: `nuevo.siguiente` y `cabeza`. No cambia: `cola`.

### 3. Lista con un nodo [A]: agregarAlFinal(B)

```textR
Antes:   cabeza → [A | null]
         cola   → [A | null]

Después: cabeza → [A | ──→ [B | null]
                              ↑ cola
```

1. `cola.siguiente = nuevo` (A apunta a B)
2. `cola = nuevo`

Cambian: `A.siguiente` y `cola`. No cambia: `cabeza`.

### 4. Lista con varios nodos [A, B, C]: agregarAlInicio(X)

```text
Antes:   cabeza → [A] → [B] → [C | null]
                                ↑ cola

Después: cabeza → [X] → [A] → [B] → [C | null]
                                      ↑ cola (no cambió)
```

Cambian: `X.siguiente` y `cabeza`. Los nodos A, B y C no se tocan.

### 5. Lista con varios nodos [A, B, C]: agregarAlFinal(X)

```text
Antes:   cabeza → [A] → [B] → [C | null]
                                ↑ cola

Después: cabeza → [A] → [B] → [C] → [X | null]
                                      ↑ cola
```

Cambian: `C.siguiente` y `cola`. No cambia: `cabeza`.

### Por qué son O(1)

Ninguna recorre la lista. Gracias a `cabeza` y `cola` se llega directo
al primero y al último, y siempre se modifican las mismas 2 referencias,
sin importar cuántos nodos haya.

### Resumen

| Caso                  | Cambia cabeza | Cambia cola | tamanio |
|-----------------------|---------------|-------------|---------|
| Vacía, al inicio/final| sí            | sí          | 0 → 1   |
| 1 nodo, al inicio     | sí            | no          | 1 → 2   |
| 1 nodo, al final      | no            | sí          | 1 → 2   |
| Varios, al inicio     | sí            | no          | n → n+1 |
| Varios, al final      | no            | sí          | n → n+1 |

### Complejidad de recorrer y consultar

| Método              | Complejidad | Por qué                                                                      |
|---------------------|-------------|------------------------------------------------------------------------------|
| `recorrer(callback)`| O(n)        | Visita cada nodo una vez, desde `cabeza` hasta llegar a `null`.              |
| `aArreglo()`        | O(n)        | Recorre todos los nodos y hace un `push` por cada uno.                       |
| `estaVacia()`       | O(1)        | Solo compara `cabeza === null`, sin recorrer.                                |
| `obtenerTamanio()`  | O(1)        | Devuelve el contador `tamanio`, que se actualiza en cada inserción.          |

## MINIRETO3 - Eliminar: los tres casos

Lista de partida en los tres casos:

```text
cabeza → [A] → [B] → [C | null]
                        ↑ cola
```

En todos los casos, si se elimina un nodo, `tamanio` baja en 1 y el método
devuelve el dato del nodo eliminado. Si ninguno cumple la condición, no
cambia nada y devuelve `null`.

### 1. Eliminar la cabeza (A)

La cabeza no tiene nodo anterior, así que se mueve el post-it `cabeza`
al siguiente nodo.

```
Antes:   cabeza → [A] → [B] → [C | null]
                                ↑ cola

Paso:    cabeza = cabeza.siguiente

Después:          [A]   (suelto, nadie le apunta)
         cabeza → [B] → [C | null]
                          ↑ cola (no cambió)
```

Cambia: `cabeza`. No cambia: `cola`.

Caso especial: si la lista tenía **un solo nodo**, `cabeza` queda en `null`
y entonces también hay que poner `cola = null`.

```
Antes:   cabeza → [A | null]    cola → [A | null]
Después: cabeza → null          cola → null
```

### 2. Eliminar un nodo intermedio (B)

Se necesita el nodo **anterior** (A), porque es A quien debe saltarse a B.

```
Antes:   cabeza → [A] → [B] → [C | null]
                  ↑ anterior   ↑ cola

Paso:    anterior.siguiente = anterior.siguiente.siguiente
         (A, en vez de apuntar a B, apunta a C)

Después:                [B]   (suelto, nadie le apunta)
         cabeza → [A] ────────→ [C | null]
                                  ↑ cola (no cambió)
```

Cambia: `A.siguiente`. No cambian: `cabeza` ni `cola`.

### 3. Eliminar la cola (C)

También se necesita el nodo anterior (B). Como B pasa a ser el último,
hay que mover `cola`.

```
Antes:   cabeza → [A] → [B] → [C | null]
                         ↑ anterior ↑ cola

Paso 1:  anterior.siguiente = anterior.siguiente.siguiente
         (B apunta a null, que era el siguiente de C)
Paso 2:  cola = anterior

Después: cabeza → [A] → [B | null]       [C] (suelto)
                          ↑ cola
```

Cambian: `B.siguiente` y `cola`. No cambia: `cabeza`.

### Resumen

| Caso               | Cambia cabeza | Cambia cola | Otro enlace cambiado |
|--------------------|---------------|-------------|----------------------|
| Cabeza (varios)    | sí            | no          | ninguno              |
| Cabeza (1 nodo)    | sí (→ null)   | sí (→ null) | ninguno              |
| Intermedio         | no            | no          | anterior.siguiente   |
| Cola               | no            | sí          | anterior.siguiente   |

### Por qué hay que recorrer

Eliminar la cabeza es O(1), pero eliminar un intermedio o la cola requiere
**recorrer** la lista para encontrar al nodo anterior. La lista solo tiene
flechas hacia adelante, así que desde un nodo no se puede "retroceder".

## Complejidad de las operaciones

n = cantidad de nodos de la lista.

| Operación                      | Complejidad | Por qué                                                                 |
|--------------------------------|-------------|-------------------------------------------------------------------------|
| Eliminar en una lista vacía    | O(1)        | `cabeza` es `null`: no hay nada que buscar, retorna `null` de inmediato. |
| Eliminar el único nodo         | O(1)        | La `cabeza` cumple la condición; solo se ajustan `cabeza` y `cola`.      |
| Eliminar la cabeza             | O(1)        | Se llega directo con `cabeza`; solo se mueve `cabeza = cabeza.siguiente`.|
| Eliminar un nodo intermedio    | O(n)        | Hay que recorrer la lista hasta encontrar al nodo anterior; luego `anterior.siguiente` salta al nodo eliminado. |
| Eliminar la cola               | O(n)        | Hay que recorrer la lista para encontrar el nodo anterior (ver abajo).   |
| Eliminar algo que no existe    | O(n)        | Se recorre toda la lista y al final no se encuentra nada.                |
| Buscar (`buscar(condicion)`)   | O(n)        | En el peor caso (el dato es el último o no existe) revisa todos los nodos. |
| Insertar después de la cola    | O(n) o O(1) | Con `insertarDespuesDe(condicion, dato)` es O(n), porque recorre la lista buscando el nodo que cumple. Si ya se sabe que es la cola, se usa `agregarAlFinal`, que es O(1) gracias a `cola`. |

## ¿Por qué eliminar la cola requiere recorrer la lista?

Tener la referencia `cola` permite llegar al último nodo directamente, pero
**no sirve para eliminarlo**. Para quitar la cola hay que hacer dos cosas:

1. Que el nodo anterior pase a apuntar a `null` (`anterior.siguiente = null`).
2. Que `cola` pase a apuntar a ese nodo anterior (`cola = anterior`).

El problema es que en una lista simplemente enlazada cada nodo solo tiene
una flecha hacia adelante (`siguiente`). Desde la cola no se puede
retroceder, no hay forma de preguntarle "¿quién está antes de ti?".

```text
cabeza → [A] → [B] → [C | null]
                        ↑ cola      (C no sabe que B lo apunta)
```

La única manera de encontrar a B es empezar desde `cabeza` y avanzar de
`siguiente` en `siguiente` hasta llegar al nodo cuyo `siguiente` sea la
`cola`. Eso recorre casi toda la lista, así que cuesta O(n).

Una vez B apunta a `null` y `cola = B`, nadie referencia al nodo C. Queda
inalcanzable y JavaScript lo libera de la memoria solo.

Esto contrasta con eliminar la cabeza, que es O(1): la cabeza no necesita
nodo anterior, solo se mueve `cabeza` al siguiente.

Nota: en una lista **doblemente enlazada** (cada nodo con `anterior` y
`siguiente`), eliminar la cola sí sería O(1), porque `cola.anterior`
da el nodo previo directamente.

## MINIRETO4 - ListaEnlazada vs. arreglo

n = cantidad de elementos. Se asume que la lista tiene `cabeza` y `cola`.

| Operación                        | ListaEnlazada | Arreglo | Por qué                                                                 |
|----------------------------------|---------------|---------|-------------------------------------------------------------------------|
| Agregar al final                 | O(1)          | O(1)*   | Lista: se llega directo con `cola`. Arreglo: `push` (*amortizado).      |
| Agregar al inicio                | O(1)          | O(n)    | Lista: solo cambian `nuevo.siguiente` y `cabeza`. Arreglo: `unshift` corre todos los elementos una posición. |
| Acceder a la atención número k   | O(k) ≈ O(n)   | O(1)    | Lista: hay que avanzar k veces desde `cabeza`. Arreglo: `arreglo[k]` salta directo a la posición. |
| Buscar (por condición)           | O(n)          | O(n)    | En ambos hay que revisar elemento por elemento hasta encontrarlo.       |
| Eliminar la primera              | O(1)          | O(n)    | Lista: `cabeza = cabeza.siguiente`. Arreglo: `shift` corre todos los elementos una posición a la izquierda. |

\* `push` es O(1) amortizado: casi siempre es directo, y de vez en cuando el arreglo
debe crecer y copiarse, pero en promedio el costo por operación sigue siendo constante.

### Conclusión

- La lista enlazada gana cuando se agrega o elimina en los **extremos** (sobre todo al inicio),
  porque solo cambia un par de referencias y no hay que mover nada.
- El arreglo gana cuando se necesita **acceso por posición**, porque la posición
  se calcula directamente.
- Buscar cuesta lo mismo en ambos: O(n).

## MINIRETO5 - Cola: estado después de encolar y desencolar

`frente` apunta al próximo en salir y `final` al último que entró.
Cada nodo apunta (`siguiente`) al que entró después de él.

### 1. Cola vacía

```
frente → null
final  → null
cantidad = 0
```

### 2. encolar("Lola")

Cola vacía: el nodo nuevo es a la vez el frente y el final.

```
frente → [Lola | null]
final  → [Lola | null]     (misma caja)
cantidad = 1
```

### 3. encolar("Toby")

`final.siguiente = nuevo` y luego `final = nuevo`.

```
frente → [Lola | ──→ [Toby | null]
                        ↑ final
cantidad = 2
```

### 4. encolar("Mía")

```
frente → [Lola | ──→ [Toby | ──→ [Mía | null]
                                    ↑ final
cantidad = 3
```

### 5. desencolar() una vez

Sale el que está al frente (Lola). Se guarda su dato y se hace
`frente = frente.siguiente`. El `final` no cambia.

```
          [Lola]   (suelto, nadie le apunta; devuelve "Lola")

frente → [Toby | ──→ [Mía | null]
                       ↑ final (no cambió)
cantidad = 2
```

### Resumen de referencias

| Operación        | Cambia frente | Cambia final | cantidad |
|------------------|---------------|--------------|----------|
| encolar (vacía)  | sí            | sí           | 0 → 1    |
| encolar (con nodos) | no         | sí           | n → n+1  |
| desencolar (varios) | sí         | no           | n → n-1  |
| desencolar (queda vacía) | sí (→ null) | sí (→ null) | 1 → 0 |

Orden de salida: Lola, Toby, Mía (el primero en entrar es el primero en salir, FIFO).
Ambas operaciones son O(1): no recorren la cola.

## Cola vs. arreglo (`push` / `shift`) con 100.000 turnos

### Tiempos medidos

| Operación (100.000 turnos)         | Cola (nodos) | Arreglo       |
|------------------------------------|--------------|---------------|
| Encolar (`encolar` / `push`)       | 3.924 ms     | 7.63 ms       |
| Desencolar (`desencolar` / `shift`)| 0.018 ms     | 12.398 s      |

`shift` tardó alrededor de **12,4 segundos**, miles de veces más que cualquier
otra operación. Los tiempos pueden variar entre ejecuciones y equipos.

### Complejidad

| Operación | Cola (nodos) | Arreglo | Por qué |
|-----------|--------------|---------|---------|
| Encolar   | O(1)         | O(1)*   | Cola: `final.siguiente = nuevo` y se mueve `final`, sin recorrer. Arreglo: `push` agrega en la última posición (*amortizado). |
| Desencolar| O(1)         | O(n)    | Cola: `frente = frente.siguiente`. Arreglo: `shift` debe correr todos los elementos una posición a la izquierda para tapar el hueco. |

Para N turnos, N desencolados cuestan:
- Cola: N × O(1) = **O(N)**
- Arreglo: N × O(n) = **O(N²)**

### Explicación de la diferencia

- **Encolar es parecido en ambas** (milisegundos). Las dos agregan al final sin mover nada. El `push` salió algo más lento por el trabajo de crecer el arreglo cuando se llena.
- **Desencolar es donde se separan.** En la cola, sacar el frente solo cambia una
  referencia (`frente`), sin importar cuántos turnos haya. En el arreglo, cada
  `shift` desplaza los elementos restantes, así que con 100.000 turnos el costo
  se acumula: unos 100.000 desplazamientos en el primer `shift`, 99.999 en el
  segundo, y así. Eso es lo que explica los 12 segundos.
- **Conclusión:** para una cola FIFO (el primero en entrar es el primero en
  salir), la lista enlazada con `frente` y `final` es la estructura adecuada,
  porque ambos extremos se manejan en O(1). El arreglo con `shift` solo sirve
  para colas pequeñas.

## MINIRETO6 - Simulación a mano: orden de atención (20 min por atención)

Política: las urgencias se atienden antes que cualquier consulta general.
Entre urgencias se respeta el orden de llegada, y lo mismo entre generales.
Hay un solo consultorio y cada atención dura 20 minutos.

### Decisiones paso a paso

| Momento | Urgencias en espera | Generales en espera | Se atiende | Inicio | Fin   |
|---------|---------------------|---------------------|------------|--------|-------|
| 8:00    | (vacía)             | Toby                | **Toby**   | 8:00   | 8:20  |
| 8:20    | Luna                | Max, Simón          | **Luna**   | 8:20   | 8:40  |
| 8:40    | Kira                | Max, Simón, Nala    | **Kira**   | 8:40   | 9:00  |
| 9:00    | Rocky               | Max, Simón, Nala    | **Rocky**  | 9:00   | 9:20  |
| 9:20    | (vacía)             | Max, Simón, Nala    | **Max**    | 9:20   | 9:40  |
| 9:40    | (vacía)             | Simón, Nala         | **Simón**  | 9:40   | 10:00 |
| 10:00   | (vacía)             | Nala                | **Nala**   | 10:00  | 10:20 |

### Resultado

| Orden | Mascota | Tipo     | Llegada | Inicio | Espera |
|-------|---------|----------|---------|--------|--------|
| 1     | Toby    | General  | 8:00    | 8:00   | 0 min  |
| 2     | Luna    | Urgencia | 8:10    | 8:20   | 10 min |
| 3     | Kira    | Urgencia | 8:25    | 8:40   | 15 min |
| 4     | Rocky   | Urgencia | 9:00    | 9:00   | 0 min  |
| 5     | Max     | General  | 8:05    | 9:20   | 75 min |
| 6     | Simón   | General  | 8:20    | 9:40   | 80 min |
| 7     | Nala    | General  | 8:40    | 10:00  | 80 min |

### Observaciones

- **Toby entra primero aunque sea general**, porque a las 8:00 es el único
  que ha llegado. La prioridad de las urgencias solo aplica entre quienes
  ya están esperando.
- A las 8:20 termina Toby y Simón llega en ese mismo minuto, pero Luna es
  urgencia, así que pasa antes que Max y Simón.
- Rocky llega a las 9:00, justo cuando Kira termina. Como es la única urgencia
  esperando y el consultorio está libre, entra de inmediato (espera 0).
- Max llegó a las 8:05, antes que Simón y Nala, así que es el primero de los
  generales cuando se vacían las urgencias.
- El consultorio no tiene tiempos muertos: atiende de corrido de 8:00 a 10:20
  (7 atenciones × 20 min = 140 min).

## MINIRETO 6 - PILAS Y COLAS

### Simulación de la recepción

### P2 Cálculo a mano

**Reglas:** el consultorio atiende de a una mascota y cada consulta dura 20 minutos. Cuando queda libre, atiende primero a las urgencias que **ya llegaron** y, si no hay, a las generales que ya llegaron. Quien llega justo a la hora en que se libera el consultorio cuenta como presente.

| Momento | Quién ya llegó y espera | Se atiende | Atención | Espera |
| --- | --- | --- | --- | --- |
| 8:00 | Toby | Toby | 8:00 a 8:20 | 0 |
| 8:20 | Max (8:05), Luna (8:10), Simón (8:20) | **Luna**, porque es urgencia | 8:20 a 8:40 | 8:20 − 8:10 = 10 |
| 8:40 | Max, Simón, Kira (8:25), Nala (8:40) | **Kira**, porque es urgencia | 8:40 a 9:00 | 8:40 − 8:25 = 15 |
| 9:00 | Max, Simón, Nala, Rocky (9:00) | **Rocky**, porque es urgencia | 9:00 a 9:20 | 0 |
| 9:20 | Max, Simón, Nala | Max (llegó primero) | 9:20 a 9:40 | 9:20 − 8:05 = 75 |
| 9:40 | Simón, Nala | Simón | 9:40 a 10:00 | 9:40 − 8:20 = 80 |
| 10:00 | Nala | Nala | 10:00 a 10:20 | 10:00 − 8:40 = 80 |

**Orden de atención:** Toby, Luna, Kira, Rocky, Max, Simón, Nala.

Dos momentos clave:

- **8:00:** solo ha llegado Toby, así que es el único que se puede atender.
- **9:00:** Rocky llega justo cuando se libera el consultorio, y por ser urgencia pasa antes que Max, que lleva 55 minutos esperando.

**Promedios esperados:**

| Tipo | Esperas | Promedio |
| --- | --- | ---: |
| Urgencias | 10 + 15 + 0 = 25, entre 3 | **8,33 min** |
| Generales | 0 + 75 + 80 + 80 = 235, entre 4 | **58,75 min** |

### P6 Comparación con el programa

| Mascota | Atención (a mano) | Atención (programa) | Espera (a mano) | Espera (programa) | ¿Coincide? |
| --- | --- | --- | ---: | ---: | :---: |
| Toby | 8:00 | 8:00 | 0 | 0 | Sí |
| Luna | 8:20 | 8:20 | 10 | 10 | Sí |
| Kira | 8:40 | 8:40 | 15 | 15 | Sí |
| Rocky | 9:00 | 9:00 | 0 | 0 | Sí |
| Max | 9:20 | 9:20 | 75 | 75 | Sí |
| Simón | 9:40 | 9:40 | 80 | 80 | Sí |
| Nala | 10:00 | 10:00 | 80 | 80 | Sí |

| Promedio | A mano | Programa | ¿Coincide? |
| --- | ---: | ---: | :---: |
| Urgencias | 8,33 min | 8,33 min | Sí |
| Generales | 58,75 min | 58,75 min | Sí |

**Conclusión:** el programa y el cálculo manual coinciden en el orden, las horas de atención, las esperas y los dos promedios. No hubo diferencias en los resultados que documentar.

## MINIRETO 7 - DESHACER Y REHACER: LA PILA

### Traza de la secuencia de prueba

**A**, **B** y **C** son tres atenciones de Lola: A = Vacunación anual, B = Control de peso y C = Limpieza dental. Las pilas se muestran con el **tope a la izquierda**.

| Paso | Acción | Pila de deshacer | Pila de rehacer | Historial de Lola |
| ---: | --- | --- | --- | --- |
| 1 | agregar A | `[agregar A]` | `[]` | A |
| 2 | agregar B | `[agregar B, agregar A]` | `[]` | A, B |
| 3 | eliminar A | `[eliminar A, agregar B, agregar A]` | `[]` | B |
| 4 | deshacer | `[agregar B, agregar A]` | `[eliminar A]` | A, B |
| 5 | deshacer | `[agregar A]` | `[agregar B, eliminar A]` | A |
| 6 | rehacer | `[agregar B, agregar A]` | `[eliminar A]` | A, B |
| 7 | agregar C | `[agregar C, agregar B, agregar A]` | `[]` | A, B, C |
| 8 | rehacer | `[agregar C, agregar B, agregar A]` | `[]` | A, B, C |

### Verificación paso a paso

- **Pasos 1 a 3:** cada acción nueva se apila en deshacer, y la pila de rehacer sigue vacía.
- **Paso 4:** deshacer `eliminar A` saca la acción del tope y la pasa a rehacer. A vuelve **a su posición original** (la primera), y no al final.
- **Paso 5:** deshacer `agregar B` borra B del historial, y la acción queda en rehacer encima de la anterior.
- **Paso 6:** rehacer `agregar B` vuelve a poner B y la regresa a la pila de deshacer. El estado es igual al del paso 2.
- **Paso 7:** agregar C es una acción nueva, así que **vacía la pila de rehacer**. Se pierde `eliminar A`, que ya no se puede rehacer.
- **Paso 8:** rehacer con la pila vacía no hace nada. Devuelve `false`, el historial queda igual y no hay errores.

También se probó que `deshacer()` y `rehacer()` con ambas pilas vacías devuelven `false` sin error.

### Cómo se revierte cada acción

| Acción | Para deshacerla | Para rehacerla |
| --- | --- | --- |
| `agregar` | Eliminar esa atención del historial | Agregarla de nuevo al final |
| `eliminar` | Volver a ponerla después de la atención que tenía antes (o al inicio si era la primera) | Eliminarla de nuevo |

Por eso la acción de `eliminar` guarda la atención borrada y la que estaba antes que ella.

### ¿Por qué la `Pila` se construyó con nodos?

Se eligió una lista de nodos (reutilizando `Nodo`) en vez de un arreglo, por estas razones:

- **Solo se trabaja en un extremo.** Una pila agrega y quita siempre por el mismo lado (el `tope`), así que basta una referencia: `apilar` hace `nuevo.siguiente = tope` y `tope = nuevo`; `desapilar` hace `tope = tope.siguiente`.
- **Costo constante garantizado.** Con nodos nunca hay que redimensionar ni copiar elementos. Con un arreglo, `push` y `pop` también son O(1), pero `push` es O(1) amortizado: de vez en cuando el arreglo debe crecer y copiarse.
- **Reutiliza lo que ya existe.** `Nodo` ya estaba hecho y probado, igual que en la `Cola`.
- **Es la misma idea del LIFO.** El último nodo apilado es el primero al que se llega, sin recorrer nada.

El arreglo habría servido igual (con `push` y `pop`, nunca `shift` ni `unshift`), pero los nodos dan O(1) real, sin el "amortizado".

### Complejidad de las operaciones de `Pila`

| Método         | Complejidad | Por qué                                                                |
|----------------|-------------|------------------------------------------------------------------------|
| `apilar(dato)` | O(1)        | Crea un nodo y mueve `tope`; no recorre la pila.                       |
| `desapilar()`  | O(1)        | Mueve `tope` al siguiente nodo y devuelve el dato; sin ciclos.         |
| `verTope()`    | O(1)        | Solo lee `tope.dato`.                                                  |
| `estaVacia()`  | O(1)        | Compara el contador `cantidad` con 0.                                  |
| `tamanio()`    | O(1)        | Devuelve el contador `cantidad`, que se actualiza al apilar y desapilar.|
| `vaciar()`     | O(1)        | Pone `tope = null` y `cantidad = 0`; el resto lo libera JavaScript.    |

Ninguna operación tiene ciclos ni recorre nodos, por eso todas son O(1), sin importar cuántas acciones haya en la pila.

## MINIRETO 8 - Patitas v0.2: la recepción completa

### Tabla de estructuras del motor

n = cantidad de elementos de la estructura.

| Estructura        | Principio | Uso en Patitas | Operaciones principales y complejidad |
|-------------------|-----------|----------------|---------------------------------------|
| `Nodo`            | Secuencial (pieza base) | Guarda una atención (`dato`) y apunta al siguiente. Lo reutilizan la lista, la cola y la pila. | Crear un nodo: O(1). |
| `ListaEnlazada`   | Secuencial | Historial de atenciones de una mascota, en orden cronológico. | `agregarAlFinal` y `agregarAlInicio`: O(1). `buscar`, `insertarDespuesDe` y `eliminar` (intermedio o cola): O(n). `eliminar` de la cabeza: O(1). `recorrer` y `aArreglo`: O(n). `estaVacia` y `obtenerTamanio`: O(1). |
| `RegistroClinico` | Secuencial, indexada por nombre (`Map`) | Un historial (`ListaEnlazada`) por mascota. | `registrarAtencion`: O(1) (buscar la clave en el `Map` y agregar al final). |
| `Cola`            | FIFO (el primero en entrar es el primero en salir) | Sala de espera: quien llega primero se atiende primero. | `encolar`, `desencolar`, `verFrente`, `estaVacia` y `tamanio`: O(1). |
| `Pila`            | LIFO (el último en entrar es el primero en salir) | Acciones del recepcionista para deshacer y rehacer. | `apilar`, `desapilar`, `verTope`, `estaVacia`, `tamanio` y `vaciar`: O(1). |
| `Recepcion`       | Dos `Cola` con prioridad | Cola de `urgencias` y cola de `generales`; las urgencias se atienden primero. | `registrarLlegada` y `llamarSiguiente`: O(1). |
| `Editor`          | Dos `Pila` sobre `RegistroClinico` | Registrar y eliminar atenciones con deshacer y rehacer. | `agregar`: O(1). `eliminar`: O(n) (hay que buscar la atención). `deshacer` y `rehacer`: O(n) en el peor caso, porque revertir busca el nodo en la lista; mover la acción entre las pilas es O(1). |

### Simulación completa de la mañana del sábado

La simulación (`src/simulacion.js`) integra todo el motor: `Recepcion` (dos colas) decide a quién atender, `Editor` registra cada atención en el historial de la mascota y la pila de deshacer permite corregir un error.

El orden de atención, las horas y las esperas son los del cálculo manual del MiniReto 6 (Toby, Luna, Kira, Rocky, Max, Simón, Nala; promedios 8,33 min en urgencias y 58,75 min en generales). Lo nuevo es el registro en el historial y la corrección del error.

### Error simulado y corrección con deshacer

A las 8:20 se atiende a **Luna** (urgencia). La recepcionista se equivoca y la registra en el historial de **Max**. Las pilas se muestran con el tope a la izquierda.

| Paso | Qué ocurre | Pila de deshacer | Pila de rehacer | Historial de Max | Historial de Luna |
| ---: | --- | --- | --- | --- | --- |
| 0 | Antes del error (solo Toby registrado a las 8:00) | `[agregar Toby]` | `[]` | no existe | no existe |
| 1 | Error: se registra la atención de Luna en Max | `[agregar Luna en Max, agregar Toby]` | `[]` | Luna (8:20) | no existe |
| 2 | Detección: `buscar` halla en el historial de Max una atención cuya mascota no es Max | igual | igual | Luna (8:20) | no existe |
| 3 | `deshacer()` | `[agregar Toby]` | `[agregar Luna en Max]` | vacío | no existe |
| 4 | Se registra la atención correcta en Luna | `[agregar Luna, agregar Toby]` | `[]` | vacío | Luna (8:20) |

- **Paso 3:** deshacer saca la acción del tope de la pila de deshacer, la revierte (elimina esa atención del historial de Max) y la pasa a la pila de rehacer.
- **Paso 4:** registrar algo nuevo es una acción nueva, así que vacía la pila de rehacer. El error ya no se puede rehacer.
- **Max** recibe su propia atención recién a las 9:20. Su historial existía vacío desde el error, por eso aparece antes que Luna en el reporte final.

### Resultado final: historial actualizado

Cada una de las 7 mascotas queda con exactamente una atención en su propio historial:

| Mascota | Atención registrada | Tipo |
| --- | --- | --- |
| Toby | 8:00 - Control de vacunas | General |
| Max | 9:20 - Revisión de piel | General |
| Luna | 8:20 - Intoxicación | Urgencia |
| Kira | 8:40 - Herida en pata | Urgencia |
| Rocky | 9:00 - Dificultad para respirar | Urgencia |
| Simón | 9:40 - Corte de uñas | General |
| Nala | 10:00 - Desparasitación | General |

El programa imprime `Atenciones registradas: 7 de 7`.

### Casos borde: llamar al siguiente con la sala vacía

`Recepcion.llamarSiguiente()` comprueba primero `estaVacia()`. Si no hay nadie esperando, muestra el mensaje `No hay mascotas esperando en la sala.` y devuelve `null`, sin lanzar errores. La simulación lo prueba al final de la mañana, cuando las dos colas ya están vacías.

## MINIRETO 9 - El catálogo de servicios: recursión

El catálogo es un árbol: cada categoría tiene `nombre`, una lista de `servicios` y una lista de `subcategorias` con **la misma forma**. Como no se sabe cuántos niveles hay, las tres funciones se resuelven con recursión: cada una se aplica a la categoría y se vuelve a aplicar a cada subcategoría.

### Diseño de cada función

| Función | Caso base | Reducción (llamada recursiva) | Combinación |
| --- | --- | --- | --- |
| `contarServicios(categoria)` | Una categoría sin subcategorías: devuelve solo `servicios.length`. Es **implícito**: el `for...of` sobre una lista vacía no hace ninguna llamada. | Se llama a sí misma con cada subcategoría. | Suma los servicios propios más lo que devuelve cada subcategoría. |
| `listarCatalogo(categoria, nivel)` | Una categoría sin subcategorías: imprime su nombre y sus servicios y termina. También implícito. | Se llama a sí misma con cada subcategoría y `nivel + 1`. | No devuelve nada: imprime el nombre, los servicios (un nivel más adentro) y luego lo que imprime cada subcategoría. La sangría es `" ".repeat(nivel * 2)`. |
| `profundidad(categoria)` | Una categoría sin subcategorías: devuelve 1. Implícito. | Se llama a sí misma con cada subcategoría. | `1 +` la mayor de las profundidades de sus subcategorías (se guarda el máximo en una variable). |

Ninguna usa ciclos anidados de profundidad fija: el único ciclo es el `for...of` sobre las subcategorías, y la recursión se encarga de bajar de nivel.

### Resultados esperados con el catálogo original

| Llamada | Resultado | Cómo sale |
| --- | --- | --- |
| `contarServicios(catalogo)` | 9 | Consultas 2 + Especializada 2 + Esterilización 2 + Limpieza dental 1 + Vacunas 2 |
| `contarServicios(Cirugías)` | 3 | Esterilización 2 + Limpieza dental 1 |
| `profundidad(catalogo)` | 3 | Patitas, Consultas y Especializada |

### Subcategoría nueva: Oftalmología dentro de Especializada

Se agrega `Oftalmología` (con el servicio `Consulta oftalmológica`, $120.000) como subcategoría de `Especializada`, sin cambiar el código de las funciones:

| Llamada | Antes | Después | Por qué |
| --- | --- | --- | --- |
| `contarServicios(catalogo)` | 9 | 10 | Hay un servicio más. |
| `profundidad(catalogo)` | 3 | 4 | Oftalmología queda un nivel por debajo de Especializada. |
| `listarCatalogo(catalogo)` | sin Oftalmología | con Oftalmología, con la sangría de nivel 4 | Recorre lo que haya en `subcategorias`. |

Las funciones se actualizan solas porque recorren la estructura y no suponen cuántos niveles hay.

### Traza de la pila de llamadas: `contarServicios(Cirugías)`

Cirugías no tiene servicios propios y tiene dos subcategorías: Esterilización (2 servicios) y Limpieza dental (1 servicio). La pila se muestra con la llamada más reciente a la derecha.

| Paso | Pila de llamadas | Qué ocurre | `total` en Cirugías |
| ---: | --- | --- | ---: |
| 1 | `[Cirugías]` | `total = 0` (sin servicios propios). Empieza el `for...of` con Esterilización. | 0 |
| 2 | `[Cirugías, Esterilización]` | `total = 2`. No tiene subcategorías: el `for...of` no hace nada. **Devuelve 2.** | 0 |
| 3 | `[Cirugías]` | Recibe 2 y lo suma. | 2 |
| 4 | `[Cirugías, Limpieza dental]` | `total = 1`. Sin subcategorías. **Devuelve 1.** | 2 |
| 5 | `[Cirugías]` | Recibe 1 y lo suma. Ya no quedan subcategorías. **Devuelve 3.** | 3 |

La pila crece cuando se llama a una subcategoría y se achica cuando esta devuelve su resultado. Es el mismo comportamiento LIFO de la `Pila` del MiniReto 7: la última llamada abierta es la primera en cerrarse.

### Cómo ejecutarlo

`node src/catalogo.js` muestra el catálogo original, los resultados (9 servicios, profundidad 3, 3 servicios en Cirugías), agrega Oftalmología y vuelve a mostrarlo (10 servicios, profundidad 4). Si otro archivo importa `src/catalogo.js`, no imprime nada: esa demostración solo corre con `require.main === module`.

## MINIRETO 10 - Buscar en profundidad: rutas y paquetes

Las cuatro funciones nuevas viven en `src/catalogo.js` y recorren el mismo árbol del MiniReto 9.

### Diseño de cada función

| Función | Qué devuelve | Caso base | Reducción | Combinación |
| --- | --- | --- | --- | --- |
| `buscarServicio(categoria, nombre)` | El servicio o `null` | Si el servicio está entre los `servicios` de la categoría, lo devuelve. Si no hay subcategorías, termina en `null`. | Se llama con cada subcategoría. | **Retorno temprano:** apenas una subcategoría devuelve algo distinto de `null`, la función lo devuelve y no sigue recorriendo. |
| `rutaDeServicio(categoria, nombre)` | Arreglo con la ruta o `null` | Si el servicio está en esta categoría, devuelve `[categoria.nombre, servicio.nombre]`. | Se llama con cada subcategoría. | Si la subcategoría encontró una ruta, antepone el nombre de esta categoría: `[categoria.nombre, ...ruta]`. Si ninguna la encuentra, `null`. |
| `sumaServicios(categoria)` (auxiliar) | Suma de precios, sin descuento | Sin subcategorías: suma solo sus servicios. | Se llama con cada subcategoría. | Suma los precios propios más lo que devuelve cada subcategoría. |
| `precioPaquete(categoria)` (principal) | Precio con 10 % de descuento | No es recursiva. | Llama **una vez** a `sumaServicios`. | Aplica el descuento **una sola vez**, al final, sobre el total. |
| `serviciosEnRango(categoria, min, max)` | Arreglo de servicios con precio entre `min` y `max` (ambos incluidos) | Sin subcategorías: devuelve solo sus servicios que están en el rango. | Se llama con cada subcategoría. | Junta los servicios propios con los arreglos que devuelve cada subcategoría. |

La separación entre `sumaServicios` (recursiva, auxiliar) y `precioPaquete` (principal) es la que evita el error del descuento repetido. Los casos borde (servicio inexistente y categoría vacía) quedan resueltos por el caso base: la búsqueda devuelve `null` y el paquete de una categoría vacía vale 0.

### Resultados con el catálogo original

| Llamada | Resultado |
| --- | --- |
| `rutaDeServicio(catalogo, "Gata")` | `["Patitas", "Cirugías", "Esterilización", "Gata"]` |
| `rutaDeServicio(catalogo, "Peluquería")` | `null` |
| `precioPaquete(Cirugías)` | **702.000** (780.000 con 10 % de descuento) |
| `serviciosEnRango(catalogo, 80000, 150000)` | 5 servicios: Consulta a domicilio (90.000), Triple felina (85.000), Dermatología (110.000), Cardiología (130.000) y Con anestesia (150.000) |

`serviciosEnRango` incluye los extremos: Con anestesia vale exactamente 150.000 y entra. Con límites exclusivos daría 4.

### El error más común: aplicar el descuento en cada llamada recursiva

Versión **incorrecta**: cada llamada suma lo suyo y multiplica por 0,9 antes de devolver.

```js
function precioPaqueteIncorrecto(categoria) {
  let total = 0;
  for (const servicio of categoria.servicios) total += servicio.precio;
  for (const sub of categoria.subcategorias) total += precioPaqueteIncorrecto(sub);
  return total * 0.9;   // el descuento se aplica en CADA llamada
}
```

Con "Cirugías" (Esterilización: 280.000 + 350.000 y Limpieza dental: 150.000):

| Llamada | Suma recibida | Resultado devuelto (con 10 %) |
| --- | ---: | ---: |
| `Esterilización` | 280.000 + 350.000 = 630.000 | 630.000 × 0,9 = **567.000** |
| `Limpieza dental` | 150.000 | 150.000 × 0,9 = **135.000** |
| `Cirugías` | 0 + 567.000 + 135.000 = 702.000 | 702.000 × 0,9 = **631.800** |

- **Resultado incorrecto:** 631.800.
- **Resultado correcto:** 702.000 (780.000 × 0,9).
- **Diferencia:** 70.200 menos, es decir, un 10 % más de descuento.

**Por qué es incorrecto:** en la llamada de Cirugías, los 567.000 y los 135.000 que recibe **ya traen el descuento**, y después se descuenta el total otra vez. Cada servicio acaba con el 10 % aplicado una vez por cada categoría que lo contiene (los de Esterilización y los de Limpieza dental, dos veces cada uno; el 10 % compuesto). Mientras más niveles tenga el catálogo, más se repite. Con un paquete de tres niveles, un servicio recibiría 1 − 0,9³ = 27,1 % de descuento en vez de 10 %.

**Cómo se corrige:** separar la suma de los descuentos. La función recursiva auxiliar (`sumaServicios`) solo suma; el descuento se aplica una vez en `precioPaquete`, que no es recursiva.

### Pruebas

`node pruebas/catalogo.js` imprime el resultado de cada función con tres casos: un servicio del primer nivel (Rabia), uno del nivel más profundo (Gata, Dermatología) y uno inexistente (Peluquería). Cada línea lleva al lado, en un comentario, el resultado esperado. También prueba la categoría vacía, el retorno temprano (un servicio repetido en dos ramas: debe devolver el de la primera y no seguir) y que la versión con el descuento repetido da 631.800 y no 702.000.

## MINIRETO 11 - El historial, de forma recursiva

Una lista enlazada también es recursiva: es un nodo seguido de otra lista más pequeña. Por eso sus operaciones se pueden escribir como una función que trabaja con un nodo y se llama a sí misma con `nodo.siguiente`. Cada método público (`tamanioRecursivo`, `costoTotalRecursivo`, `buscarRecursivo`, `imprimirAlReves`) llama a una función auxiliar que recibe un nodo: `tamanioDesde`, `costoDesde`, `buscarDesde` e `imprimirDesde`.

### Diseño de cada operación recursiva

| Operación | Caso base | Reducción | Combinación |
| --- | --- | --- | --- |
| `tamanioRecursivo` | `nodo === null` devuelve 0 | `tamanioDesde(nodo.siguiente)` | `1 +` el tamaño del resto |
| `costoTotalRecursivo` | `nodo === null` devuelve 0 | `costoDesde(nodo.siguiente)` | `nodo.dato.costo +` el costo del resto |
| `buscarRecursivo` | `nodo === null` devuelve `null` | `buscarDesde(nodo.siguiente, condicion)` | Si el nodo cumple la condición, devuelve su dato y no sigue (retorno temprano). Si no, devuelve lo que encuentre el resto. |
| `imprimirAlReves` | `nodo === null` no hace nada | `imprimirDesde(nodo.siguiente)` | Primero baja hasta el final y **después** imprime el nodo, al volver. |

### Por qué la pila de llamadas imprime al revés

`imprimirDesde` llama primero a sí misma con el siguiente nodo y solo después imprime. Entonces cada nodo queda "esperando" en la pila de llamadas hasta que todos los que vienen detrás terminan. Al volver, se imprimen en orden inverso: el último nodo en entrar en la pila es el primero en imprimir. La pila de llamadas hace el trabajo de una pila explícita, sin arreglos ni objetos `Pila`.

Traza con el historial de Lola (vacunación 02/02, control de peso 15/03 y limpieza dental 20/05). La pila se muestra con la llamada más reciente a la derecha:

| Paso | Pila de llamadas | Qué ocurre | Imprime |
| ---: | --- | --- | --- |
| 1 | `[vacunación]` | Llama con el siguiente nodo. Todavía no imprime. | |
| 2 | `[vacunación, control]` | Llama con el siguiente nodo. | |
| 3 | `[vacunación, control, limpieza]` | Llama con el siguiente nodo. | |
| 4 | `[vacunación, control, limpieza, null]` | Caso base: no hace nada y devuelve. | |
| 5 | `[vacunación, control, limpieza]` | Vuelve y ahora sí imprime. | 20/05 Limpieza dental |
| 6 | `[vacunación, control]` | Vuelve e imprime. | 15/03 Control de peso |
| 7 | `[vacunación]` | Vuelve e imprime. | 02/02 Vacunación anual |

Salida completa de los tres historiales: Lola (20/05, 15/03, 02/02), Toby (05/04, 12/01, 10/01) y Mía (25/02, 18/02).

### Comparación con la versión iterativa (Lola, Toby y Mía)

| Mascota | Tamaño (iterativo / recursivo) | Costo total (iterativo / recursivo) | Primera vacunación (`buscar` / `buscarRecursivo`) | ¿Coinciden? |
| --- | --- | --- | --- | :---: |
| Lola | 3 / 3 | 275.000 / 275.000 | 02/02 / 02/02 | Sí |
| Toby | 3 / 3 | 265.000 / 265.000 | 05/04 / 05/04 | Sí |
| Mía | 2 / 2 | 280.000 / 280.000 | `null` / `null` | Sí |

### Desbordamiento de la pila con muchas atenciones

Cada llamada recursiva deja un "marco" en la pila de llamadas hasta que termina, y la recursión de `tamanioRecursivo` no termina ninguna llamada hasta llegar al último nodo. Con n nodos hay **n marcos abiertos a la vez**, así que la recursión usa memoria O(n) en la pila. Esa pila tiene un tamaño fijo, y cuando se llena, JavaScript lanza `RangeError: Maximum call stack size exceeded`.

Resultado medido con Node v26.13.0 (el límite exacto depende de la versión de Node, de la máquina y de la función):

| Atenciones en la lista | `tamanioRecursivo()` |
| ---: | --- |
| 1.000 | 1000 |
| 5.000 | 5000 |
| 8.000 | 8000 |
| 10.000 | 10000 |
| 12.000 | 12000 |
| 15.000 | 15000 o `RangeError: Maximum call stack size exceeded` (cambia entre ejecuciones) |
| 20.000 | `RangeError: Maximum call stack size exceeded` |
| 50.000 | `RangeError: Maximum call stack size exceeded` |
| **100.000** | **`RangeError: Maximum call stack size exceeded`** |

El límite está entre 12.000 y 20.000 llamadas anidadas. **No es un número fijo:** con el mismo código, en unas ejecuciones `tamanioRecursivo()` aguanta 15.000 y en otras ya falla con esa cantidad. Depende de la versión de Node, de la máquina y de cómo optimiza el motor el código en cada ejecución. Lo que no cambia es que con 100.000 atenciones siempre falla. La lista se puede crear sin problema (los nodos viven en el montón), pero recorrerla con recursión no cabe en la pila.

La versión iterativa sí funciona con 100.000: `obtenerTamanio()` devuelve 100000 y el costo total con un ciclo da 100.000.000 (cada atención de prueba cuesta 1.000). Un ciclo `while` reutiliza las mismas variables y no acumula marcos.

### Tabla de tiempo y memoria

n = cantidad de nodos de la lista.

| Operación | Versión | Tiempo | Memoria | Comentario |
| --- | --- | --- | --- | --- |
| Tamaño | Iterativa con el contador (`obtenerTamanio`) | O(1) | O(1) | Devuelve `tamanio`, que se actualiza al agregar y eliminar. |
| Tamaño | Iterativa recorriendo con un ciclo | O(n) | O(1) | Una variable contador. |
| Tamaño | Recursiva (`tamanioRecursivo`) | O(n) | **O(n)** | n marcos en la pila de llamadas. Se desborda con listas largas. |
| Costo total | Iterativa (`recorrer` con un acumulador) | O(n) | O(1) | Una variable acumuladora. |
| Costo total | Recursiva (`costoTotalRecursivo`) | O(n) | **O(n)** | n marcos en la pila de llamadas. |
| Buscar | Iterativa (`buscar`) | O(n) en el peor caso | O(1) | Se detiene al encontrar el dato. |
| Buscar | Recursiva (`buscarRecursivo`) | O(n) en el peor caso | **O(n)** en el peor caso | Si el dato no está o está al final, quedan n marcos abiertos. Si está al principio, termina enseguida. |
| Imprimir al revés | Iterativa | O(n) | O(n) | Necesita guardar los datos en un arreglo o en una `Pila` explícita para invertir el orden. |
| Imprimir al revés | Recursiva (`imprimirAlReves`) | O(n) | O(n) | La pila de llamadas hace de pila. No se necesita otra estructura. |

En tiempo, las dos versiones son iguales (cada nodo se visita una vez). La diferencia está en la **memoria**: el ciclo usa una cantidad constante y la recursión crece con el tamaño de la lista.

### Decisión: qué versión es la oficial del motor

| Operación | Versión oficial | Por qué |
| --- | --- | --- |
| Tamaño | **Iterativa, con el contador** (`obtenerTamanio`) | Es O(1) en tiempo y en memoria, y no depende de cuántas atenciones haya. |
| Costo total | **Iterativa** (recorrer con un acumulador) | Usa memoria constante y no se desborda con historiales largos. |
| Buscar | **Iterativa** (`buscar`) | Misma razón: O(1) de memoria, sin riesgo de `RangeError`. |
| Imprimir al revés | **Recursiva** (`imprimirAlReves`) | Es la forma más corta y clara de invertir el orden sin una estructura extra, y el historial de una mascota es corto (decenas de atenciones, muy lejos de las ~10.000 que aguanta la pila). **Límite documentado:** si algún historial llegara a miles de atenciones, habría que cambiarla por una versión con la `Pila` del motor. |

**Qué se gana con la recursión:** código más corto y que sigue la forma de la estructura (un nodo y el resto de la lista). **Qué se pierde:** memoria O(n) en la pila de llamadas y el riesgo de `RangeError` con listas largas. Para las operaciones que se pueden hacer con un ciclo sin esfuerzo, el ciclo es mejor. Solo `imprimirAlReves` aprovecha la pila de llamadas como herramienta.

### Cómo ejecutarlo

`node pruebas/recursivo.js` muestra la comparación entre las versiones, el historial al revés de las tres mascotas y la prueba de desbordamiento.

## MINIRETO 12 - Patitas v1.0: lanzamiento

### Organización final del proyecto

En v1.0 el código de `src/` se separó en dos carpetas: `estructuras/` (las estructuras de datos genéricas, que no saben nada de veterinarias) y `dominio/` (lo específico de Patitas, que usa esas estructuras).

```text
patitas-motor/
├── demo.js                    # Demostración completa con un solo comando
├── src/
│   ├── estructuras/
│   │   ├── Nodo.js
│   │   ├── ListaEnlazada.js
│   │   ├── Cola.js
│   │   └── Pila.js
│   └── dominio/
│       ├── RegistroClinico.js
│       ├── Recepcion.js
│       ├── Editor.js
│       ├── catalogo.js
│       ├── reporte.js
│       └── simulacion.js
├── pruebas/
│   ├── todo.js                # Todas las estructuras, con OK o FALLA
│   └── (una prueba por MiniReto: nodos, lista, cola, editor, catalogo, recursivo)
├── bitacora.md
└── README.md
```

**Nota sobre las secciones anteriores de esta bitácora:** fueron escritas cuando todos los archivos estaban juntos en `src/`. Un archivo como `src/Cola.js` ahora está en `src/estructuras/Cola.js`, y `src/simulacion.js` en `src/dominio/simulacion.js`. El contenido y los resultados no cambiaron.

La regla de dependencias es de un solo sentido: `dominio/` usa a `estructuras/`, y `estructuras/` no usa a `dominio/`. Por eso `Nodo`, `ListaEnlazada`, `Cola` y `Pila` se podrían reutilizar en otro proyecto sin tocarlos.

### Resumen de los 12 MiniRetos

| # | Qué se construyó | Estructura o técnica elegida | Por qué |
| ---: | --- | --- | --- |
| 1 | La pieza mínima del historial | `Nodo` (`dato` y `siguiente`) enlazado a mano | Cada atención apunta a la siguiente, como en la carpeta de papel. Perder un enlace pierde todo lo que hay detrás. |
| 2 | El historial como lista | `ListaEnlazada` con `cabeza`, `cola` y `tamanio` | Agregar al inicio y al final sin recorrer: O(1). |
| 3 | Corregir el historial | `buscar`, `insertarDespuesDe` y `eliminar` con nodo anterior y actual | Cubrir los casos borde (cabeza, cola, lista vacía) sin romper la cadena. |
| 4 | Patitas v0.1 | `RegistroClinico`: un `Map` de nombre de mascota a `ListaEnlazada` | Acceso directo a cada mascota y su historial en orden cronológico. La lista gana frente al arreglo al agregar o quitar en los extremos. |
| 5 | La sala de espera | `Cola` (FIFO) con nodos | Quien llega primero se atiende primero. `desencolar` es O(1), mientras que `shift` de un arreglo es O(n): unos 12 segundos con 100.000 turnos. |
| 6 | Urgencias primero | `Recepcion` con dos `Cola` (urgencias y generales) y una simulación por eventos | La prioridad se logra eligiendo de qué cola se llama, sin reordenar nada. |
| 7 | Deshacer y rehacer | `Pila` (LIFO) y `Editor` con dos pilas | La última acción es la primera en deshacerse; una acción nueva vacía la pila de rehacer. |
| 8 | Patitas v0.2 | Integración: `Recepcion`, `Editor` y `RegistroClinico` en una simulación | Un error (Luna registrada en Max) se detecta con `buscar` y se corrige con `deshacer`. |
| 9 | El catálogo de servicios | Árbol de categorías con recursión | Las categorías contienen categorías de la misma forma, y no se sabe cuántos niveles hay. El caso base es implícito. |
| 10 | Rutas y paquetes | Búsqueda recursiva con retorno temprano; `sumaServicios` auxiliar y `precioPaquete` principal | Separar la suma recursiva del descuento evita aplicarlo varias veces (631.800 en vez de 702.000). |
| 11 | El historial, de forma recursiva | Versiones recursivas de la lista, comparadas con las iterativas | La recursión usa memoria O(n) en la pila de llamadas y se desborda con listas largas. Se mantienen los ciclos, salvo en `imprimirAlReves`. |
| 12 | Patitas v1.0 | Organización en `estructuras/` y `dominio/`, `demo.js`, `pruebas/todo.js` y documentación | Un solo comando muestra todo el motor y otro lo verifica. |

### Qué estructura se eligió para cada problema

| Problema | Estructura elegida | Por qué esa y no otra |
| --- | --- | --- |
| Guardar las atenciones de una mascota en orden | `ListaEnlazada` | Se agrega por los extremos en O(1) y no hay que correr elementos como en un arreglo. |
| Encontrar el historial de una mascota por su nombre | `Map` hacia una `ListaEnlazada` | Buscar por clave es directo. Recorrer una lista para encontrar una mascota sería O(n). |
| Atender en el orden de llegada | `Cola` | Es exactamente FIFO: `encolar` al final y `desencolar` del frente, los dos en O(1). |
| Atender primero las urgencias | Dos `Cola` | Cada tipo conserva su orden de llegada, y basta mirar primero la cola de urgencias. |
| Deshacer y rehacer errores | Dos `Pila` | Lo último que se hizo es lo primero que se deshace: LIFO. |
| Catálogo con categorías dentro de categorías | Objetos anidados y recursión | La forma se repite en cada nivel y la profundidad no es fija. Un ciclo con niveles fijos no alcanzaría. |
| Invertir un historial sin usar otra estructura | Recursión (`imprimirAlReves`) | La pila de llamadas guarda los nodos pendientes y los imprime al volver. |
| Contar, sumar o buscar en un historial | Ciclos (versión iterativa) | Misma complejidad de tiempo que la recursión, pero memoria O(1) y sin riesgo de `RangeError`. |

### Historial de commits

Hay un commit por cada MiniReto, más uno de revisión de los MiniRetos 1 al 7.

| MiniReto | Commit |
| ---: | --- |
| 1 | `22632` Build first linked list node and clinical history |
| 2 | `2339a` Implement linked list with head and tail |
| 3 | `483ba` Add search, insertion, and deletion operations |
| 4 | `015d9` Release clinical registry v0.1 |
| 5 | `fc675` Implement FIFO queue with nodes |
| 6 | `8c862` Implement priority queue reception simulation |
| 7 | `8f30e` Add undo and redo with two stacks |
| Revisión 1 al 7 | `491ce` Review and polish minireto 1-7 deliverables |
| 8 | `ab5c0` Integrate reception simulation as v0.2 |
| 9 | `30a76` Add recursive service catalog functions |
| 10 | `cf373` Add recursive search, paths and package pricing |
| 11 | `157a5` Add recursive list operations and stack overflow test |
| 12 | commit de lanzamiento v1.0 |

### Cómo se verifica la versión v1.0

1. `node demo.js` muestra las cinco secciones sin errores: catálogo, simulación con urgencias, corrección con deshacer y rehacer, historiales finales y búsqueda de un servicio con su ruta y precio de paquete.
2. `node pruebas/todo.js` muestra `OK` en cada verificación y termina con `TODAS LAS PRUEBAS OK`. Cada estructura tiene al menos un caso normal y un caso borde.
3. Se clona el repositorio en una carpeta nueva y se repiten los dos comandos, para comprobar que no depende de archivos que solo existen en la carpeta de trabajo.
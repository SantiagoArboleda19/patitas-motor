const { Nodo } = require('../src/estructuras/Nodo');

// Atenciones de Lola, gata de 4 años
const vacunacion = { fecha: "02/02", motivo: "Vacunación", veterinario: "Dra. Ríos", costo: 85000 };
const controlPeso = { fecha: "15/03", motivo: "Control de peso", veterinario: "Dr. Gómez", costo: 40000 };
const limpiezaDental = { fecha: "20/05", motivo: "Limpieza dental", veterinario: "Dra. Ríos", costo: 150000 };

// Un nodo por atención
const nodo1 = new Nodo(vacunacion);
const nodo2 = new Nodo(controlPeso);
const nodo3 = new Nodo(limpiezaDental);

// Enlace manual en orden cronológico
nodo1.siguiente = nodo2;
nodo2.siguiente = nodo3;

// Referencia al primer nodo
const cabeza = nodo1;

// Recorrido 1: imprimir cada atención
console.log("===== Historial de Lola =====");
let actual = cabeza;
while (actual !== null) {
    const a = actual.dato;
    console.log(a.fecha + " - " + a.motivo + " (" + a.veterinario + ") $" + a.costo.toLocaleString("es-CO"));
    actual = actual.siguiente;
}

// Recorrido 2: costo total
let costoTotal = 0;
actual = cabeza;
while (actual !== null) {
    costoTotal += actual.dato.costo;
    actual = actual.siguiente;
}
console.log("Costo total: $" + costoTotal.toLocaleString("es-CO"));
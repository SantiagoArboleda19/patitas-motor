const { RegistroClinico } = require('../src/dominio/RegistroClinico');
const { ListaEnlazada } = require('../src/estructuras/ListaEnlazada');
const { atenciones } = require('../src/dominio/reporte');

// Historiales de Lola, Toby y Mía
const registro = new RegistroClinico();
for (const a of atenciones) {
  registro.registrarAtencion(a.mascota, a);
}

// ---------- Comparación: recursiva contra iterativa ----------
console.log("===== Recursiva contra iterativa =====");
for (const [mascota, historial] of registro.historiales) {
  // Versiones iterativas (con ciclo)
  let costoIterativo = 0;
  historial.recorrer((a) => {
    costoIterativo += a.costo;
  });
  const esVacuna = (a) => a.motivo.includes("Vacunación");
  const vacunaIterativa = historial.buscar(esVacuna);
  const vacunaRecursiva = historial.buscarRecursivo(esVacuna);

  console.log("== " + mascota + " ==");
  console.log("Tamaño:    iterativo", historial.obtenerTamanio(), "| recursivo", historial.tamanioRecursivo());
  console.log("Costo:     iterativo", costoIterativo, "| recursivo", historial.costoTotalRecursivo());
  console.log("Vacunación: iterativa", vacunaIterativa && vacunaIterativa.fecha,
    "| recursiva", vacunaRecursiva && vacunaRecursiva.fecha);
  console.log("¿Coinciden los tres?",
    historial.obtenerTamanio() === historial.tamanioRecursivo() &&
    costoIterativo === historial.costoTotalRecursivo() &&
    vacunaIterativa === vacunaRecursiva);
}

// ---------- imprimirAlReves ----------
console.log("\n===== Historial al revés (de la más reciente a la más antigua) =====");
for (const [mascota, historial] of registro.historiales) {
  console.log("== " + mascota + " ==");
  historial.imprimirAlReves();
}

// ---------- Desbordamiento de la pila con muchas atenciones ----------
console.log("\n===== ¿Cuántas atenciones aguanta la recursión? =====");
function crearLista(cantidad) {
  const lista = new ListaEnlazada();
  for (let i = 0; i < cantidad; i++) {
    lista.agregarAlFinal({ fecha: "01/01", motivo: "Atención " + i, veterinario: "Dra. Ríos", costo: 1000 });
  }
  return lista;
}

const cantidades = [1000, 5000, 8000, 10000, 12000, 15000, 20000, 50000, 100000];
for (const cantidad of cantidades) {
  const lista = crearLista(cantidad);
  try {
    const tamanio = lista.tamanioRecursivo();
    console.log(cantidad, "atenciones -> tamanioRecursivo() =", tamanio);
  } catch (error) {
    console.log(cantidad, "atenciones -> " + error.name + ": " + error.message);
  }
}

// La versión iterativa no tiene ese problema con 100.000
const grande = crearLista(100000);
let costoGrande = 0;
grande.recorrer((a) => {
  costoGrande += a.costo;
});
console.log("\nCon 100.000 atenciones, la versión iterativa sí funciona:");
console.log("obtenerTamanio() =", grande.obtenerTamanio(), "| costo total (con ciclo) =", costoGrande);
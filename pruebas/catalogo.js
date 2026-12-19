const {
  catalogo,
  buscarServicio,
  rutaDeServicio,
  precioPaquete,
  serviciosEnRango,
} = require('../src/dominio/catalogo');

const cirugias = catalogo.subcategorias[1];
const vacia = { nombre: "Vacía", servicios: [], subcategorias: [] };

// ---------- buscarServicio ----------
console.log("=== buscarServicio ===");
console.log("Rabia (primer nivel):", buscarServicio(catalogo, "Rabia"));          // { nombre: 'Rabia', precio: 45000 }
console.log("Gata (más profundo):", buscarServicio(catalogo, "Gata"));            // { nombre: 'Gata', precio: 280000 }
console.log("Peluquería (no existe):", buscarServicio(catalogo, "Peluquería"));   // null
console.log("Categoría vacía:", buscarServicio(vacia, "Gata"));                   // null

// Retorno temprano: el servicio "X" está en dos ramas. Debe devolver el de la primera y no seguir.
const duplicado = {
  nombre: "Raíz",
  servicios: [],
  subcategorias: [
    { nombre: "Rama 1", servicios: [{ nombre: "X", precio: 1 }], subcategorias: [] },
    { nombre: "Rama 2", servicios: [{ nombre: "X", precio: 2 }], subcategorias: [] },
  ],
};
console.log("X repetido:", buscarServicio(duplicado, "X"));                       // { nombre: 'X', precio: 1 }

// ---------- rutaDeServicio ----------
console.log("\n=== rutaDeServicio ===");
console.log("Rabia:", rutaDeServicio(catalogo, "Rabia"));                         // [ 'Patitas', 'Vacunas', 'Rabia' ]
console.log("Gata:", rutaDeServicio(catalogo, "Gata"));                           // [ 'Patitas', 'Cirugías', 'Esterilización', 'Gata' ]
console.log("Dermatología:", rutaDeServicio(catalogo, "Dermatología"));           // [ 'Patitas', 'Consultas', 'Especializada', 'Dermatología' ]
console.log("Peluquería:", rutaDeServicio(catalogo, "Peluquería"));               // null
console.log("Categoría vacía:", rutaDeServicio(vacia, "Gata"));                   // null

// ---------- precioPaquete ----------
console.log("\n=== precioPaquete ===");
console.log("Cirugías:", precioPaquete(cirugias));                                // 702000  (780.000 con 10 % de descuento)
console.log("Vacunas:", precioPaquete(catalogo.subcategorias[2]));                // 117000  (130.000 con 10 % de descuento)
console.log("Categoría vacía:", precioPaquete(vacia));                            // 0

// Error común: aplicar el descuento en cada llamada recursiva
function precioPaqueteIncorrecto(categoria) {
  let total = 0;
  for (const servicio of categoria.servicios) {
    total += servicio.precio;
  }
  for (const sub of categoria.subcategorias) {
    total += precioPaqueteIncorrecto(sub);
  }
  return total * 0.9;   // aquí está el error: el descuento se repite en cada llamada
}
console.log("Cirugías con el error del descuento repetido:", precioPaqueteIncorrecto(cirugias)); // 631800 (incorrecto)

// ---------- serviciosEnRango ----------
console.log("\n=== serviciosEnRango (80.000 a 150.000) ===");
const enRango = serviciosEnRango(catalogo, 80000, 150000);
for (const servicio of enRango) {
  console.log("-", servicio.nombre, "$" + servicio.precio);
}
console.log("Cantidad:", enRango.length);                                         // 5
console.log("Rango sin servicios (1 a 10):", serviciosEnRango(catalogo, 1, 10));  // []
console.log("Categoría vacía:", serviciosEnRango(vacia, 0, 999999)); 
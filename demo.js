const {
  catalogo,
  listarCatalogo,
  contarServicios,
  profundidad,
  buscarServicio,
  rutaDeServicio,
  precioPaquete,
} = require('./src/dominio/catalogo');
const {
  llegadas,
  simulacionRecepcion,
  mostrarEsperas,
  mostrarHistoriales,
} = require('./src/dominio/simulacion');

// Se ejecuta la mañana una sola vez y las secciones 2, 3 y 4 muestran sus resultados
const resultado = simulacionRecepcion(llegadas);

console.log("==================================================");
console.log("  PATITAS MOTOR v1.0 - DEMOSTRACIÓN");
console.log("==================================================");

// ---------- 1. Catálogo de servicios ----------
console.log("\n1. CATÁLOGO DE SERVICIOS");
listarCatalogo(catalogo);
console.log("Servicios:", contarServicios(catalogo), "| Niveles:", profundidad(catalogo));

// ---------- 2. Simulación de la mañana con urgencias ----------
console.log("\n2. SIMULACIÓN DE LA MAÑANA (las urgencias pasan primero)");
mostrarEsperas(resultado);

// ---------- 3. Corrección con deshacer y rehacer ----------
console.log("\n3. CORRECCIÓN CON DESHACER Y REHACER");
for (const mensaje of resultado.eventos) {
  console.log(mensaje);
}
const editor = resultado.editor;
const historialNala = editor.registro.historiales.get("Nala");
console.log("Antes de deshacer, Nala tiene", historialNala.tamanio, "atención.");
editor.deshacer();
console.log("Después de deshacer, Nala tiene", historialNala.tamanio, "atenciones.");
editor.rehacer();
console.log("Después de rehacer, Nala vuelve a tener", historialNala.tamanio, "atención.");

// ---------- 4. Historiales finales ----------
console.log("\n4. HISTORIALES FINALES");
mostrarHistoriales(editor, llegadas.length);

// ---------- 5. Búsqueda de un servicio ----------
console.log("\n5. BÚSQUEDA DE UN SERVICIO");
const nombre = "Gata";
const servicio = buscarServicio(catalogo, nombre);
const ruta = rutaDeServicio(catalogo, nombre);
console.log("Servicio:", servicio.nombre, "- $" + servicio.precio.toLocaleString("es-CO"));
console.log("Ruta:", ruta.join(" > "));
const cirugias = catalogo.subcategorias[1];
console.log("Paquete completo de " + cirugias.nombre + " (con 10 % de descuento): $" +
  precioPaquete(cirugias).toLocaleString("es-CO"));
console.log("Servicio inexistente (Peluquería):", rutaDeServicio(catalogo, "Peluquería"));
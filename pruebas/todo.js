const { Nodo } = require('../src/estructuras/Nodo');
const { ListaEnlazada } = require('../src/estructuras/ListaEnlazada');
const { Cola } = require('../src/estructuras/Cola');
const { Pila } = require('../src/estructuras/Pila');
const { RegistroClinico } = require('../src/dominio/RegistroClinico');
const { Recepcion } = require('../src/dominio/Recepcion');
const { Editor } = require('../src/dominio/Editor');
const { catalogo, contarServicios, profundidad, buscarServicio, rutaDeServicio, precioPaquete } = require('../src/dominio/catalogo');

let fallas = 0;
function verificar(descripcion, condicion) {
  if (condicion) {
    console.log("OK    - " + descripcion);
  } else {
    console.log("FALLA - " + descripcion);
    fallas++;
  }
}

// ---------- Nodo ----------
console.log("== Nodo ==");
const nodo = new Nodo("A");
verificar("normal: guarda el dato y siguiente empieza en null", nodo.dato === "A" && nodo.siguiente === null);
nodo.siguiente = new Nodo("B");
nodo.siguiente = null;
verificar("borde: al perder el enlace, el siguiente queda en null", nodo.siguiente === null);

// ---------- ListaEnlazada ----------
console.log("\n== ListaEnlazada ==");
const lista = new ListaEnlazada();
lista.agregarAlFinal("A");
lista.agregarAlFinal("B");
lista.agregarAlInicio("X");
verificar("normal: agrega al inicio y al final en orden (X, A, B)", lista.aArreglo().join(",") === "X,A,B");
verificar("normal: tamanio, cabeza y cola correctos", lista.tamanio === 3 && lista.cabeza.dato === "X" && lista.cola.dato === "B");
verificar("normal: buscar encuentra el dato", lista.buscar((d) => d === "A") === "A");
lista.eliminar((d) => d === "B");
verificar("normal: eliminar la cola mueve la cola y deja siguiente en null", lista.cola.dato === "A" && lista.cola.siguiente === null);
const vacia = new ListaEnlazada();
verificar("borde: eliminar en una lista vacía devuelve null", vacia.eliminar((d) => d === "A") === null);
verificar("borde: buscar algo que no existe devuelve null", lista.buscar((d) => d === "Z") === null);
verificar("borde: lista vacía tiene tamanio 0 y estaVacia es true", vacia.tamanio === 0 && vacia.estaVacia() === true);

// ---------- ListaEnlazada: versiones recursivas ----------
console.log("\n== ListaEnlazada (recursivas) ==");
const historial = new ListaEnlazada();
historial.agregarAlFinal({ fecha: "02/02", motivo: "Vacunación", veterinario: "Dra. Ríos", costo: 85000 });
historial.agregarAlFinal({ fecha: "15/03", motivo: "Control", veterinario: "Dr. Gómez", costo: 40000 });
verificar("normal: tamanioRecursivo y costoTotalRecursivo coinciden con los esperados",
  historial.tamanioRecursivo() === 2 && historial.costoTotalRecursivo() === 125000);
verificar("normal: buscarRecursivo encuentra la atención",
  historial.buscarRecursivo((a) => a.motivo === "Control").fecha === "15/03");
verificar("borde: en una lista vacía devuelven 0 y null",
  vacia.tamanioRecursivo() === 0 && vacia.costoTotalRecursivo() === 0 && vacia.buscarRecursivo(() => true) === null);

// ---------- Cola ----------
console.log("\n== Cola ==");
const cola = new Cola();
cola.encolar("Lola");
cola.encolar("Toby");
cola.encolar("Mía");
verificar("normal: sale en el orden en que llegó (FIFO)", cola.desencolar() === "Lola" && cola.desencolar() === "Toby" && cola.verFrente() === "Mía");
cola.desencolar();
verificar("borde: al vaciarse, frente y final quedan en null", cola.frente === null && cola.final === null && cola.tamanio() === 0);
verificar("borde: desencolar en una cola vacía devuelve null", cola.desencolar() === null);

// ---------- Pila ----------
console.log("\n== Pila ==");
const pila = new Pila();
pila.apilar(1);
pila.apilar(2);
pila.apilar(3);
verificar("normal: sale en orden inverso (LIFO)", pila.desapilar() === 3 && pila.verTope() === 2 && pila.tamanio() === 2);
pila.vaciar();
verificar("borde: desapilar una pila vacía devuelve null", pila.desapilar() === null && pila.estaVacia() === true);

// ---------- RegistroClinico ----------
console.log("\n== RegistroClinico ==");
const registro = new RegistroClinico();
registro.registrarAtencion("Lola", { fecha: "02/02", costo: 85000 });
registro.registrarAtencion("Lola", { fecha: "15/03", costo: 40000 });
verificar("normal: crea el historial y agrega las atenciones al final",
  registro.historiales.get("Lola").tamanio === 2 && registro.historiales.get("Lola").cola.dato.fecha === "15/03");
verificar("borde: una mascota sin atenciones no tiene historial", registro.historiales.get("Toby") === undefined);

// ---------- Recepcion ----------
console.log("\n== Recepcion ==");
const recepcion = new Recepcion();
recepcion.registrarLlegada({ mascota: "Toby", tipo: "General" });
recepcion.registrarLlegada({ mascota: "Luna", tipo: "Urgencia" });
recepcion.registrarLlegada({ mascota: "Max", tipo: "General" });
verificar("normal: la urgencia se atiende antes que las generales", recepcion.llamarSiguiente().mascota === "Luna");
verificar("normal: entre generales se respeta el orden de llegada", recepcion.llamarSiguiente().mascota === "Toby");
recepcion.llamarSiguiente();
const logOriginal = console.log;
console.log = () => {};                           // se silencia el mensaje de "sala vacía" mientras se prueba
const respuestaVacia = recepcion.llamarSiguiente();
console.log = logOriginal;
verificar("borde: llamar al siguiente con la sala vacía devuelve null sin fallar", respuestaVacia === null);

// ---------- Editor ----------
console.log("\n== Editor ==");
const editor = new Editor();
const atencionA = { fecha: "02/02", motivo: "A" };
const atencionB = { fecha: "15/03", motivo: "B" };
editor.agregar("Lola", atencionA);
editor.agregar("Lola", atencionB);
editor.deshacer();
verificar("normal: deshacer quita la última atención agregada", editor.registro.historiales.get("Lola").tamanio === 1);
editor.rehacer();
verificar("normal: rehacer la vuelve a poner", editor.registro.historiales.get("Lola").tamanio === 2);
editor.deshacer();
editor.agregar("Lola", { fecha: "20/05", motivo: "C" });
verificar("borde: una acción nueva vacía la pila de rehacer", editor.rehacer() === false);
const editorVacio = new Editor();
verificar("borde: deshacer y rehacer con las pilas vacías devuelven false", editorVacio.deshacer() === false && editorVacio.rehacer() === false);

// ---------- Catálogo ----------
console.log("\n== Catálogo ==");
verificar("normal: contarServicios da 9 y profundidad da 3", contarServicios(catalogo) === 9 && profundidad(catalogo) === 3);
verificar("normal: la ruta de Gata es la completa", rutaDeServicio(catalogo, "Gata").join(">") === "Patitas>Cirugías>Esterilización>Gata");
verificar("normal: el paquete de Cirugías cuesta 702000", precioPaquete(catalogo.subcategorias[1]) === 702000);
verificar("borde: un servicio inexistente devuelve null", buscarServicio(catalogo, "Peluquería") === null && rutaDeServicio(catalogo, "Peluquería") === null);
verificar("borde: una categoría vacía tiene 0 servicios y profundidad 1",
  contarServicios({ nombre: "V", servicios: [], subcategorias: [] }) === 0 &&
  profundidad({ nombre: "V", servicios: [], subcategorias: [] }) === 1);

// ---------- Resultado ----------
console.log("\n==============================");
if (fallas === 0) {
  console.log("TODAS LAS PRUEBAS OK");
} else {
  console.log("FALLARON " + fallas + " PRUEBAS");
}
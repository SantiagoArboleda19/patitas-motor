const assert = require('node:assert');
const { Pila } = require('../src/estructuras/Pila');
const { Editor } = require('../src/dominio/Editor');

// ---------- Pila (LIFO) ----------
const pila = new Pila();
assert.strictEqual(pila.estaVacia(), true);
assert.strictEqual(pila.desapilar(), null);   // vacía: sin errores
assert.strictEqual(pila.verTope(), null);
pila.apilar(1);
pila.apilar(2);
pila.apilar(3);
assert.strictEqual(pila.verTope(), 3);
assert.strictEqual(pila.tamanio(), 3);
assert.strictEqual(pila.desapilar(), 3);      // último en entrar, primero en salir
assert.strictEqual(pila.desapilar(), 2);
assert.strictEqual(pila.desapilar(), 1);
assert.strictEqual(pila.estaVacia(), true);
console.log("Pila: LIFO y pila vacía OK\n");

// ---------- Editor: secuencia de 8 pasos ----------
const A = { fecha: "02/02", motivo: "Vacunación anual", veterinario: "Dra. Ríos", costo: 85000 };
const B = { fecha: "15/03", motivo: "Control de peso",  veterinario: "Dr. Gómez", costo: 40000 };
const C = { fecha: "20/05", motivo: "Limpieza dental",  veterinario: "Dra. Ríos", costo: 150000 };
const nombre = new Map([[A, "A"], [B, "B"], [C, "C"]]);

const editor = new Editor();

// Pila escrita de tope a base, por ejemplo "agregar B, agregar A"
function textoPila(p) {
  const items = [];
  let actual = p.tope;
  while (actual !== null) {
    const accion = actual.dato;
    const verbo = accion.tipo === "agregar atención" ? "agregar" : "eliminar";
    items.push(verbo + " " + nombre.get(accion.atencion));
    actual = actual.siguiente;
  }
  return items.join(", ");
}

function textoHistorial() {
  const lista = editor.registro.historiales.get("Lola");
  return lista ? lista.aArreglo().map((a) => nombre.get(a)).join(", ") : "";
}

function paso(n, titulo, accion, esperado) {
  const resultado = accion();
  const real = {
    deshacer: textoPila(editor.pilaDeshacer),
    rehacer: textoPila(editor.pilaRehacer),
    historial: textoHistorial(),
  };
  console.log("Paso " + n + ": " + titulo);
  console.log("  deshacer: [" + real.deshacer + "]");
  console.log("  rehacer:  [" + real.rehacer + "]");
  console.log("  historial de Lola: " + real.historial);
  assert.deepStrictEqual(real, esperado, "Falló el paso " + n);
  return resultado;
}

paso(1, "agregar A", () => editor.agregar("Lola", A),
  { deshacer: "agregar A", rehacer: "", historial: "A" });

paso(2, "agregar B", () => editor.agregar("Lola", B),
  { deshacer: "agregar B, agregar A", rehacer: "", historial: "A, B" });

paso(3, "eliminar A", () => editor.eliminar("Lola", (a) => a === A),
  { deshacer: "eliminar A, agregar B, agregar A", rehacer: "", historial: "B" });

paso(4, "deshacer", () => editor.deshacer(),
  { deshacer: "agregar B, agregar A", rehacer: "eliminar A", historial: "A, B" });

paso(5, "deshacer", () => editor.deshacer(),
  { deshacer: "agregar A", rehacer: "agregar B, eliminar A", historial: "A" });

paso(6, "rehacer", () => editor.rehacer(),
  { deshacer: "agregar B, agregar A", rehacer: "eliminar A", historial: "A, B" });

paso(7, "agregar C (vacía la pila de rehacer)", () => editor.agregar("Lola", C),
  { deshacer: "agregar C, agregar B, agregar A", rehacer: "", historial: "A, B, C" });

const r8 = paso(8, "rehacer (no hace nada)", () => editor.rehacer(),
  { deshacer: "agregar C, agregar B, agregar A", rehacer: "", historial: "A, B, C" });
assert.strictEqual(r8, false);

// ---------- Editor: pilas vacías ----------
const vacio = new Editor();
assert.strictEqual(vacio.deshacer(), false);
assert.strictEqual(vacio.rehacer(), false);

// Eliminar algo que no existe no guarda ninguna acción
assert.strictEqual(vacio.eliminar("Lola", (a) => a === A), null);
assert.strictEqual(vacio.pilaDeshacer.estaVacia(), true);

console.log("\nTodas las pruebas pasaron");
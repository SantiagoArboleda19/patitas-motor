const { RegistroClinico } = require('./RegistroClinico');
const { atenciones } = require('./reporte');
const { Pila } = require('./Pila');

class Editor {
    constructor() {
        this.pilaDeshacer = new Pila();
        this.pilaRehacer = new Pila();
        this.registro = new RegistroClinico();
    }

    agregar(mascota, atencion) {
        this.registro.registrarAtencion(mascota, atencion);
        this.guardarAccion({ tipo: "agregar atención", mascota, atencion });
        return true
    }

    eliminar(mascota, condicion) {
        const lista = this.registro.historiales.get(mascota);
        if (!lista) return null;

        const atenciones = lista.aArreglo();
        const indice = atenciones.findIndex(condicion);
        if (indice === -1) return null;
        
        const anterior = indice > 0 ? atenciones[indice - 1] : null;      
        const atencion = lista.eliminar(condicion);
        this.guardarAccion({ tipo: "eliminar atención", mascota, atencion, anterior});
        return true;
    }

    deshacer() {
        if (this.pilaDeshacer.estaVacia()) return false;        
        const registro = this.pilaDeshacer.desapilar();
        this.revertir(registro);
        this.pilaRehacer.apilar(registro);
        return true;
    }

    rehacer() {
        if (this.pilaRehacer.estaVacia()) return false;
        const registro = this.pilaRehacer.desapilar();
        this.aplicar(registro)
        this.pilaDeshacer.apilar(registro);
        return true;
    }

    guardarAccion(accion) {        
        this.pilaDeshacer.apilar(accion);
        this.pilaRehacer.vaciar();
    }

    aplicar(accion) {
        if (accion.tipo === "agregar atención") {
            this.registro.registrarAtencion(accion.mascota, accion.atencion)
        } else {
            this.registro.historiales.get(accion.mascota)
                .eliminar((a) => a === accion.atencion);
        }
    }

    revertir(accion) {
        const lista = this.registro.historiales.get(accion.mascota);
        if (accion.tipo === "agregar atención") {
            lista.eliminar((a) => a === accion.atencion);
        } else if (accion.anterior){
            lista.insertarDespuesDe((a) => a === accion.anterior, accion.atencion)
        } else {
            lista.agregarAlInicio(accion.atencion)
        }
    }
}

const editor = new Editor();

console.log(editor.pilaDeshacer);
console.log(editor.pilaRehacer);

for (const atencion of atenciones) {
    editor.agregar(atencion.mascota, atencion)
}

console.log(editor.pilaDeshacer);
console.log(editor.pilaRehacer);
console.log("===================");

function mostrarEditor() {
    for (const [mascota, atencion] of editor.registro.historiales) {
        console.log(`===== ${mascota} =====`);
        atencion.recorrer((a) => {
            console.log(a.fecha + " - " +
                a.motivo + " (" + a.veterinario + ") $"
                + a.costo);
        })
    }
}

console.log(editor.eliminar("Lola", (a) => a.motivo === "Vacunación anual" ));

mostrarEditor();
console.log("===================");

console.log(editor.registro.historiales);
console.log("===================");
editor.deshacer();
console.log("===================");
console.log(editor.registro.historiales);

console.log("===================")
console.log(editor.pilaDeshacer);
console.log(editor.pilaRehacer);

console.log("===================");
editor.agregar(atenciones[2].mascota, atenciones[2]);

console.log(editor.pilaDeshacer);
console.log(editor.pilaRehacer);
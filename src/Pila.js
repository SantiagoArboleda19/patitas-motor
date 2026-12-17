const { Nodo } = require('./Nodo');

class Pila {
    constructor(){
        this.tope = null
        this.cantidad = 0;
    }

    apilar(dato){
        const nuevo = new Nodo(dato);
        nuevo.siguiente = this.tope;
        this.tope = nuevo;
        this.cantidad ++;
    }

    desapilar(){
        if (!this.tope) return null
        const valor = this.tope.dato;
        this.tope = this.tope.siguiente;
        this.cantidad--;
        return valor;
    }

    verTope(){
        return this.tope ? this.tope.dato : null;
    }

    estaVacia() {
    return this.cantidad === 0;
    }

    tamanio(){
        return this.cantidad;
    }

    vaciar(){
        this.tope = null
        this.cantidad = 0;
    }
}

module.exports = { Pila }
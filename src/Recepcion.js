const { Cola } = require('./Cola')

class Recepcion {
    constructor(){
        this.urgencias = new Cola();
        this.generales = new Cola();
    }

    registrarLlegada(turno){
        if(turno.tipo === "Urgencia") this.urgencias.encolar(turno);
        else this.generales.encolar(turno); 
    }

    llamarAlSiguiente(){
        if(this.urgencias.tamanio() > 0) return this.urgencias.desencolar()
        return this.generales.desencolar()
    }

    estaVacia(){
    return this.urgencias.estaVacia() && this.generales.estaVacia();
    }
}

module.exports = { Recepcion };
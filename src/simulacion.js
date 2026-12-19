const { Recepcion } = require("./Recepcion");
const { Editor } = require("./Editor");

const llegadas = [
  {
    horaLlegada: "8:00",
    mascota: "Toby",
    tipo: "General",
    motivo: "Control de vacunas",
  },
  {
    horaLlegada: "8:05",
    mascota: "Max",
    tipo: "General",
    motivo: "Revisión de piel",
  },
  {
    horaLlegada: "8:10",
    mascota: "Luna",
    tipo: "Urgencia",
    motivo: "Intoxicación",
  },
  {
    horaLlegada: "8:20",
    mascota: "Simón",
    tipo: "General",
    motivo: "Corte de uñas",
  },
  {
    horaLlegada: "8:25",
    mascota: "Kira",
    tipo: "Urgencia",
    motivo: "Herida en pata",
  },
  {
    horaLlegada: "8:40",
    mascota: "Nala",
    tipo: "General",
    motivo: "Desparasitación",
  },
  {
    horaLlegada: "9:00",
    mascota: "Rocky",
    tipo: "Urgencia",
    motivo: "Dificultad para respirar",
  },
];

/**
 * Crea src/simulacion.js, que recorra el tiempo de la mañana: registra las llegadas a medida que ocurren y, cada vez que el consultorio queda libre, llama al siguiente.
    Muestra para cada mascota su hora de llegada, su hora de atención y sus minutos de espera.
    Calcula el tiempo de espera promedio de urgencias y de generales.
 */

const aMinutos = (hora) => {
  const [h, m] = hora.split(":").map(Number);
  let minutos = h * 60 + m;
  return minutos;
};

const aHora = (min) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h + ":" + m.toString().padStart(2, "0");
};

const DURACION = 20;

// Error que se simula: la recepcionista registra a Luna en el historial de Max
const ERROR_SIMULADO = { mascota: "Luna", registradaEn: "Max" };

// Registra una atención en el historial de una mascota a través del Editor
function registrarEnHistorial(editor, destino, turno, horaAtencion) {
  editor.agregar(destino, {
    mascota: turno.mascota,
    fecha: horaAtencion,
    motivo: turno.motivo,
    tipo: turno.tipo,
  });
}

function simulacionRecepcion(llegadas) {
  const recepcion = new Recepcion();
  const editor = new Editor();
  let reloj = aMinutos(llegadas[0].horaLlegada);
  let siguienteLlegada = 0;
  const atendidos = [];
  const esperas = { Urgencia: [], General: [] };

  while (siguienteLlegada < llegadas.length || !recepcion.estaVacia()) {
    while (
      siguienteLlegada < llegadas.length &&
      aMinutos(llegadas[siguienteLlegada].horaLlegada) <= reloj
    ) {
      recepcion.registrarLlegada(llegadas[siguienteLlegada]);
      siguienteLlegada++;
    }

    if (!recepcion.estaVacia()) {
      const mascota = recepcion.llamarSiguiente();
      const horaAtencion = aHora(reloj);
      const espera = reloj - aMinutos(mascota.horaLlegada);
      esperas[mascota.tipo].push(espera);
      atendidos.push({
        mascota: mascota.mascota,
        horaLlegada: mascota.horaLlegada,
        horaAtencion: horaAtencion,
        tiempoEspera: espera + " minutos",
      });
      reloj += DURACION; // la atención termina y se registra en el historial

      if (mascota.mascota === ERROR_SIMULADO.mascota) {
        // 1) Error: se registra en la mascota equivocada
        registrarEnHistorial(editor, ERROR_SIMULADO.registradaEn, mascota, horaAtencion);

        // 2) Detección: en ese historial hay una atención de otra mascota
        const intruso = editor.registro.historiales
          .get(ERROR_SIMULADO.registradaEn)
          .buscar((a) => a.mascota !== ERROR_SIMULADO.registradaEn);
        if (intruso) {
          console.log(
            "Error detectado: la atención de " + intruso.mascota +
            " quedó en el historial de " + ERROR_SIMULADO.registradaEn + ". Se deshace.",
          );
          // 3) Corrección con deshacer y registro correcto
          editor.deshacer();
          registrarEnHistorial(editor, mascota.mascota, mascota, horaAtencion);
          console.log("Corregido: ahora está en el historial de " + mascota.mascota + ".\n");
        }
      } else {
        registrarEnHistorial(editor, mascota.mascota, mascota, horaAtencion);
      }
    } else reloj++;
  }

  const promedio = (lista) =>
    lista.length ? lista.reduce((a, b) => a + b, 0) / lista.length : 0;

  console.log("===== Reporte de atención =====");
  console.table(atendidos);
  console.log(
    "Promedio urgencias:",
    promedio(esperas.Urgencia).toFixed(2),
    "min",
  );
  console.log(
    "Promedio generales:",
    promedio(esperas.General).toFixed(2),
    "min",
  );

  console.log("\n===== Historial actualizado =====");
  let totalRegistradas = 0;
  for (const [nombre, historial] of editor.registro.historiales) {
    console.log("== " + nombre + " ==");
    historial.recorrer((a) => {
      console.log("  " + a.fecha + " - " + a.motivo + " (" + a.tipo + ")");
    });
    totalRegistradas += historial.tamanio;
  }
  console.log("Atenciones registradas:", totalRegistradas, "de", llegadas.length);

  // Validación de seguridad: la sala quedó vacía y se intenta llamar al siguiente
  console.log("\nLlamar al siguiente con la sala vacía:");
  recepcion.llamarSiguiente();

  return atendidos;
}

simulacionRecepcion(llegadas);

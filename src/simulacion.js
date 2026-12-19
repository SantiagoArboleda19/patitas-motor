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
const recepcion = new Recepcion();
const editor = new Editor();

function simulacionRecepcion(llegadas) {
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
      const espera = reloj - aMinutos(mascota.horaLlegada);
      esperas[mascota.tipo].push(espera);
      atendidos.push({
        mascota: mascota.mascota,
        horaLlegada: mascota.horaLlegada,
        horaAtencion: aHora(reloj),
        tiempoEspera: espera + " minutos",
      });

      editor.agregar(mascota.mascota, {
        mascota: mascota.mascota,
        fecha: aHora(reloj),
        motivo: mascota.motivo,
        veterinario: "Dra. Ríos", 
        costo: 0,
      });
      reloj += DURACION;
    } else reloj++;
  }

  const promedio = (lista) =>
    lista.length ? lista.reduce((a, b) => a + b, 0) / lista.length : 0;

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
  return atendidos;
}

simulacionRecepcion(llegadas);

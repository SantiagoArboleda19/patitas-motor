const catalogo = {
    nombre: "Patitas",
    servicios: [],
    subcategorias: [
        {
            nombre: "Consultas",
            servicios: [
                { nombre: "Consulta general", precio: 60000 },
                { nombre: "Consulta a domicilio", precio: 90000 },
            ],
            subcategorias: [
                {
                    nombre: "Especializada",
                    servicios: [
                        { nombre: "Dermatología", precio: 110000 },
                        { nombre: "Cardiología", precio: 130000 },
                    ],
                    subcategorias: [],
                },
            ],
        },
        {
            nombre: "Cirugías",
            servicios: [],
            subcategorias: [
                {
                    nombre: "Esterilización",
                    servicios: [
                        { nombre: "Gata", precio: 280000 },
                        { nombre: "Perra", precio: 350000 },
                    ],
                    subcategorias: [],
                },
                {
                    nombre: "Limpieza dental",
                    servicios: [{ nombre: "Con anestesia", precio: 150000 }],
                    subcategorias: [],
                },
            ],
        },
        {
            nombre: "Vacunas",
            servicios: [
                { nombre: "Rabia", precio: 45000 },
                { nombre: "Triple felina", precio: 85000 },
            ],
            subcategorias: [],
        },
    ],
};

function contarServicios(categoria) {
    let total = categoria.servicios.length;
    for (const sub of categoria.subcategorias) {
        total += contarServicios(sub);
    }
    return total;
}

function listarCatalogo(categoria, nivel = 0) {
    console.log(" ".repeat(nivel * 2) + categoria.nombre);
    for (const servicio of categoria.servicios) {
        console.log(
            " ".repeat((nivel + 1) * 2) + "- " + servicio.nombre + ": $" +
            servicio.precio.toLocaleString("es-CO"),
        );
    }
    for (const sub of categoria.subcategorias) {
        listarCatalogo(sub, nivel + 1);
    }
}

function profundidad(categoria) {
    let maxHijos = 0;
    for (const sub of categoria.subcategorias) {
        const p = profundidad(sub);
        if (p > maxHijos) maxHijos = p;
    }
    return 1 + maxHijos;
}

module.exports = { catalogo, contarServicios, listarCatalogo, profundidad };

if (require.main === module) {
    console.log("===== Catálogo original =====");
    listarCatalogo(catalogo);
    console.log("\nServicios:", contarServicios(catalogo));   // 9
    console.log("Profundidad:", profundidad(catalogo));        // 3

    const cirugias = catalogo.subcategorias[1];
    console.log("Servicios en Cirugías:", contarServicios(cirugias)); // 3

    const especializada = catalogo.subcategorias[0].subcategorias[0];
    especializada.subcategorias.push({
        nombre: "Oftalmología",
        servicios: [{ nombre: "Consulta oftalmológica", precio: 120000 }],
        subcategorias: [],
    });

    console.log("\n===== Catálogo con Oftalmología =====");
    listarCatalogo(catalogo);
    console.log("\nServicios:", contarServicios(catalogo));   // 10
    console.log("Profundidad:", profundidad(catalogo));        // 4
}
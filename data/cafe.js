/* VEREDA · la página del café (cafe.html)
   Los dos cafés son las dos líneas de la marca: RAÍZ (permanente) y ORIGEN (lotes numerados).
   Lo confirmado: la finca de don José, cerca de Sevilla (Valle del Cauca), a 1.750 msnm; tostión,
   molienda y empaque propios. Variedad, proceso, tueste y notas quedan en null hasta tener la ficha
   del lote real (PENDIENTES.md): en vista previa se marcan PENDIENTE y en producción no aparecen.
   Nunca se escriben notas o procesos que no correspondan al lote real (manual de marca).
   Las guías de los métodos y las proporciones de las bebidas son generales.
   Los precios salen de data/menu.js. */

window.CC_CAFE = {
  "cafes": [
    {
      "nombre": "VEREDA · RAÍZ",
      "uso": "Para el espresso y las bebidas con leche",
      "origen": "Valle del Cauca · cerca de Sevilla",
      "finca": "La finca de don José",
      "variedad": null,
      "proceso": null,
      "altura": "1.750 m s. n. m.",
      "tueste": null,
      "tueste_nivel": null,
      "notas": null,
      "perfil": null,
      "descripcion": "La línea permanente: el café que sostiene las conversaciones importantes. Tostado, molido y empacado por nosotros."
    },
    {
      "nombre": "VEREDA · ORIGEN",
      "uso": "Para los métodos manuales",
      "origen": "Valle del Cauca · cerca de Sevilla",
      "finca": "La finca de don José",
      "variedad": null,
      "proceso": null,
      "altura": "1.750 m s. n. m.",
      "tueste": null,
      "tueste_nivel": null,
      "notas": null,
      "perfil": null,
      "descripcion": "Lotes limitados y numerados: un origen que se descubre. Cuando un lote se acaba, te lo decimos."
    }
  ],

  // Guía general de cada método (cuerpo y acidez de 1 a 5).
  "guia_metodos": {
    "Prensa francesa": { "molienda": "Gruesa", "tiempo": "4 min", "proporcion": "1:15", "cuerpo": 5, "acidez": 2, "para": "Si te gusta el café con cuerpo." },
    "V60": { "molienda": "Media fina", "tiempo": "3 min", "proporcion": "1:16", "cuerpo": 3, "acidez": 4, "para": "Si quieres sentir la fruta del café." },
    "Sifón japonés": { "molienda": "Media", "tiempo": "3 – 4 min", "proporcion": "1:15", "cuerpo": 3, "acidez": 3, "para": "Si te gusta verlo: el agua sube y baja por el vidrio." },
    "Origami": { "molienda": "Media fina", "tiempo": "2 min 30 s", "proporcion": "1:16", "cuerpo": 2, "acidez": 5, "para": "Si buscas una taza ligera y brillante." },
    "Chemex": { "molienda": "Media gruesa", "tiempo": "4 min", "proporcion": "1:16", "cuerpo": 2, "acidez": 4, "para": "Si te gusta una taza limpia y suave." }
  },

  // Cómo se arma cada bebida, de abajo hacia arriba (porcentaje de la taza).
  "tazas": {
    "Espresso": [["espresso", 100]],
    "Americano": [["espresso", 30], ["agua", 70]],
    "Latte": [["espresso", 25], ["leche", 60], ["espuma", 15]],
    "Capuchino": [["espresso", 33], ["leche", 33], ["espuma", 34]],
    "Moccachino": [["chocolate", 20], ["espresso", 25], ["leche", 40], ["espuma", 15]],
    "Café con leche de almendras": [["espresso", 30], ["almendras", 70]]
  },

  // Platos de la sección «Café con licor» que no llevan café: no salen en esta página.
  "licor_sin_cafe": ["Mimosa clásica"],

  // Videos (por ejemplo, hechos con Higgsfield). Mientras estén en null, se ve la foto.
  // Formato y dónde guardarlos: README.md → «Videos». Prompts sugeridos: PENDIENTES.md → 6.
  // «_vertical» es opcional: se usa en pantallas más altas que anchas (celular).
  "videos": {
    "portada": "assets/video/cafe-portada.mp4",
    "portada_vertical": "assets/video/cafe-portada-vertical.mp4",
    "metodos": null
  }
};

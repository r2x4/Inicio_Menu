/* ===== SALCHIPAPAS MODULE ===== */
const salchipapas = [
  {
    id: 17,
    nombre: "Salchipapa Tradicional",
    precio: 0, // Precio pending - por configurar
    categoria: "salchipapas",
    img: "img/salchipapa.jpg",
    descripcion: "Salchichas y papas con ketchup y mostaza"
  },
  {
    id: 18,
    nombre: "Salchipapa Especial",
    precio: 0, // Precio pending - por configurar
    categoria: "salchipapas",
    img: "img/salchipapa-especial.jpg",
    descripcion: "Salchichas y papas con salsas gourmet"
  },
  {
    id: 19,
    nombre: "Salchipapa Mixta",
    precio: 0, // Precio pending - por configurar
    categoria: "salchipapas",
    img: "img/salchipapa-mixta.jpg",
    descripcion: "Salchichas y papas con pollo y extras"
  },
  {
    id: 20,
    nombre: "Salchipapa con Pollo y Tocineta",
    precio: 0, // Precio pending - por configurar
    categoria: "salchipapas",
    img: "img/salchipapa-con-pollo-y-tocineta.jpg",
    descripcion: "Salchichas, pollo crujiente y tocino"
  }
];

/* ===== EXPORT PARA MÓDULOS ES ===== */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { salchipapas };
}
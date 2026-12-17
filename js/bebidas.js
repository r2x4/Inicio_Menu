/* ===== BEBIDAS MODULE ===== */
const bebidas = [
  {
    id: 21,
    nombre: "Gaseosas",
    precio: 0, // Precio pending - por configurar
    categoria: "bebidas",
    img: "img/gaseosas.jpg",
    descripcion: "Refrescos de cola y limonada"
  },
  {
    id: 22,
    nombre: "Agua",
    precio: 0, // Precio pending - por configurar
    categoria: "bebidas",
    img: "img/agua.jpg",
    descripcion: "Agua mineral sin gas"
  },
  {
    id: 23,
    nombre: "Té Frío",
    precio: 0, // Precio pending - por configurar
    categoria: "bebidas",
    img: "img/te-frío.jpg",
    descripcion: "Té negro o verde con limón"
  },
  {
    id: 24,
    nombre: "Otros",
    precio: 0, // Precio pending - por configurar
    categoria: "bebidas",
    img: "img-otras-bebidas.jpg",
    descripcion: "Cerveza, refrescos y bebidas variadas"
  }
];

/* ===== EXPORT PARA MÓDULOS ES ===== */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { bebidas };
}
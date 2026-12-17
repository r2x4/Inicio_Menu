/* ===== JUGOS NATURALES MODULE ===== */
const jugos = [
  {
    id: 25,
    nombre: "Jugo de Mora",
    precio: 0, // Precio pending - por configurar
    categoria: "jugos naturales",
    img: "img/jugo-mora.jpg",
    descripcion: "Extracto natural de mora con azúcar"
  },
  {
    id: 26,
    nombre: "Jugo de Mango",
    precio: 0, // Precio pending - por configurar
    categoria: "jugos naturales",
    img: "img/jugo-mango.jpg",
    descripcion: "Extracto natural de mango con azúcar"
  },
  {
    id: 27,
    nombre: "Jugo de Maracuyá",
    precio: 0, // Precio pending - por configurar
    categoria: "jugos naturales",
    img: "img/jugo-maracuyá.jpg",
    descripcion: "Extracto natural de maracuyá con azúcar"
  },
  {
    id: 28,
    nombre: "Jugo de Fresa",
    precio: 0, // Precio pending - por configurar
    categoria: "jugos naturales",
    img: "img/jugo-fresa.jpg",
    descripcion: "Extracto natural de fresa con azúcar"
  },
  {
    id: 29,
    nombre: "Jugo de Lulo",
    precio: 0, // Precio pending - por configurar
    categoria: "jugos naturales",
    img: "img/jugo-lulo.jpg",
    descripcion: "Extracto natural de lulo con azúcar"
  },
  {
    id: 30,
    nombre: "Jugo de Guanábana",
    precio: 0, // Precio pending - por configurar
    categoria: "jugos naturales",
    img: "img/jugo-guanabana.jpg",
    descripcion: "Extracto natural de guanábana con azúcar"
  }
];

/* ===== EXPORT PARA MÓDULOS ES ===== */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { jugos };
}
/* ===== HAMBURGUESAS MODULE ===== */
const hamburguesas = [
  {
    id: 7,
    nombre: "Hamburguesa Clásica",
    precio: 0, // Precio pending - por configurar
    categoria: "hamburguesas",
    img: "img/hamburguesa-clasica.jpg",
    descripcion: "Carne, lechuga, tomate y cebolla"
  },
  {
    id: 8,
    nombre: "Hamburguesa Especial",
    precio: 0, // Precio pending - por configurar
    categoria: "hamburguesas",
    img: "img/hamburguesa-especial.jpg",
    descripcion: "Carne especial con salsa secreta"
  },
  {
    id: 9,
    nombre: "Hamburguesa de Pollo",
    precio: 0, // Precio pending - por configurar
    categoria: "hamburguesas",
    img: "img/hamburguesa-pollo.jpg",
    descripcion: "Pollo a la parrilla con vegetales"
  },
  {
    id: 10,
    nombre: "Hamburguesa Doble Carne",
    precio: 0, // Precio pending - por configurar
    categoria: "hamburguesas",
    img: "img/hamburguesa-doble-carne.jpg",
    descripcion: "Porción doble de carne con queso"
  },
  {
    id: 11,
    nombre: "Hamburguesa BBQ",
    precio: 0, // Precio pending - por configurar
    categoria: "hamburguesas",
    img: "img/hamburguesa-bbq.jpg",
    descripcion: "Carne a la BBQ con cebolla caramelizada"
  },
  {
    id: 12,
    nombre: "Hamburguesa Ranchera",
    precio: 0, // Precio pending - por configurar
    categoria: "hamburguesas",
    img: "img/hamburguesa-ranchera.jpg",
    descripcion: "Picante con jalapeños y salsa ranchera"
  },
  {
    id: 13,
    nombre: "Hamburguesa Simple",
    precio: 0, // Precio pending - por configurar
    categoria: "hamburguesas",
    img: "img/hamburguesa-simple.jpg",
    descripcion: "Hamburguesa con carne y vegetales"
  }
];

/* ===== EXPORT PARA MÓDULOS ES ===== */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { hamburguesas };
}
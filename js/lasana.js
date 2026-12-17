/* ===== LASAÑA MODULE ===== */
const lasana = [
  {
    id: 14,
    nombre: "Lasaña de Carne",
    precio: 0, // Precio pending - por configurar
    categoria: "lasaña",
    img: "img/lasana.jpg",
    descripcion: "Capas de pasta con carne molida y salsa blanca"
  },
  {
    id: 15,
    nombre: "Lasaña de Pollo",
    precio: 0, // Precio pending - por configurar
    categoria: "lasaña",
    img: "img/lasana-pollo.jpg",
    descripcion: "Capas de pasta con pollo y vegetales"
  },
  {
    id: 16,
    nombre: "Lasaña Mixta",
    precio: 0, // Precio pending - por configurar
    categoria: "lasaña",
    img: "img/lasana-mixta.jpg",
    descripcion: "Capas de pasta con carne y pollo"
  }
];

/* ===== EXPORT PARA MÓDULOS ES ===== */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { lasana };
}
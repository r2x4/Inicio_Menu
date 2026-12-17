const bebidas = [
  { id: 21, nombre: 'Gaseosas', precio: 4000, categoria: 'bebidas', img: 'img/bebidas/gaseosas.jpg', descripcion: 'Bebidas gaseosas bien frías', activo: true },
  { id: 22, nombre: 'Agua', precio: 3000, categoria: 'bebidas', img: 'img/bebidas/agua.jpg', descripcion: 'Agua para acompañar tu comida', activo: true },
  { id: 23, nombre: 'Té Frío', precio: 4500, categoria: 'bebidas', img: 'img/bebidas/te-frio.jpg', descripcion: 'Té frío refrescante', activo: true },
  { id: 24, nombre: 'Otras bebidas', precio: 5000, categoria: 'bebidas', img: 'img/bebidas/otras-bebidas.jpg', descripcion: 'Una opción refrescante para cada gusto', activo: true }
];

if (typeof module !== 'undefined' && module.exports) module.exports = { bebidas };

/* ===== PIZZAS MODULE ===== */
const pizzas = [
  {
    id: 1,
    nombre: "Pizza Hawaiana",
    precio: 0, // Precio pending - por configurar
    categoria: "pizzas",
    img: "img/pizza-hawaiana.jpg",
    descripcion: "Salsa de tomate, mozzarella, jamón y piña"
  },
  {
    id: 2,
    nombre: "Pizza Pepperoni",
    precio: 0, // Precio pending - por configurar
    categoria: "pizzas",
    img: "img/pizza-pepperoni.jpg",
    descripcion: "Salsa de tomate, mozzarella y pepperoni"
  },
  {
    id: 3,
    nombre: "Pizza Jamón y Queso",
    precio: 0, // Precio pending - por configurar
    categoria: "pizzas",
    img: "img/pizza-jamon-y-queso.jpg",
    descripcion: "Salsa de tomate, mozzarella y jamón"
  },
  {
    id: 4,
    nombre: "Pizza Pollo con Champiñones",
    precio: 0, // Precio pending - por configurar
    categoria: "pizzas",
    img: "img/pizza-pollo-con-champinones.jpg",
    descripcion: "Salsa de tomate, mozzarella, pollo y champiñones"
  },
  {
    id: 5,
    nombre: "Pizza Mexicana",
    precio: 0, // Precio pending - por configurar
    categoria: "pizzas",
    img: "img/pizza-mexicana.jpg",
    descripcion: "Salsa de tomate, mozzarella, picante y verduras"
  },
  {
    id: 6,
    nombre: "Pizza Vegetariana",
    precio: 0, // Precio pending - por configurar
    categoria: "pizzas",
    img: "img/pizza-vegetariana.jpg",
    descripcion: "Salsa de tomate, mozzarella y verduras asadas"
  }
];

/* ===== EXPORT PARA MÓDULOS ES ===== */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { pizzas };
}
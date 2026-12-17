const pizzas = [
  { id: 1, nombre: 'Pizza Hawaiana', precio: 28000, categoria: 'pizzas', img: 'img/pizzas/pizza-hawaiana.jpg', descripcion: 'Salsa de tomate, mozzarella, jamón y piña', activo: true },
  { id: 2, nombre: 'Pizza Pepperoni', precio: 30000, categoria: 'pizzas', img: 'img/pizzas/pizza-pepperoni.jpg', descripcion: 'Salsa de tomate, mozzarella y pepperoni', activo: true },
  { id: 3, nombre: 'Pizza Jamón y Queso', precio: 26000, categoria: 'pizzas', img: 'img/pizzas/pizza-jamon-queso.jpg', descripcion: 'Salsa de tomate, mozzarella y jamón', activo: true },
  { id: 4, nombre: 'Pizza Pollo con Champiñones', precio: 30000, categoria: 'pizzas', img: 'img/pizzas/pizza-pollo-champinones.jpg', descripcion: 'Salsa de tomate, mozzarella, pollo y champiñones', activo: true },
  { id: 5, nombre: 'Pizza Mexicana', precio: 32000, categoria: 'pizzas', img: 'img/pizzas/pizza-mexicana.jpg', descripcion: 'Salsa de tomate, mozzarella, picante y verduras', activo: true },
  { id: 6, nombre: 'Pizza Vegetariana', precio: 27000, categoria: 'pizzas', img: 'img/pizzas/pizza-vegetariana.jpg', descripcion: 'Salsa de tomate, mozzarella y verduras asadas', activo: true }
];

if (typeof module !== 'undefined' && module.exports) module.exports = { pizzas };

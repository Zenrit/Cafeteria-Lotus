// ============================================================
// DATOS: productos, carrito y pedidos
// Se guardan en localStorage para que no se pierdan al recargar.
// ============================================================

// Las categorías (un OBJETO: la clave es el id y el valor tiene nombre y emoji)
const categorias = {
  "bebidas-calientes": { nombre: "Bebidas calientes", emoji: "☕" },
  "bebidas-frias": { nombre: "Bebidas frías", emoji: "🧊" },
  "postres-dulces": { nombre: "Postres dulces", emoji: "🍰" },
  "postres-salados": { nombre: "Snacks salados", emoji: "🥪" }
};

// Los productos que trae el menú la primera vez (un ARRAY de OBJETOS)
const productosIniciales = [
  { id: 1, nombre: "Americano", categoria: "bebidas-calientes", precio: 3000, descripcion: "", imagen: "img/c1.png" },
  { id: 2, nombre: "Matcha", categoria: "bebidas-calientes", precio: 5000, descripcion: "", imagen: "img/c2.png" },
  { id: 3, nombre: "Latte", categoria: "bebidas-calientes", precio: 3500, descripcion: "", imagen: "img/c3.png" },
  { id: 4, nombre: "Café de frutilla", categoria: "bebidas-calientes", precio: 3800, descripcion: "", imagen: "img/c4.png" },
  { id: 5, nombre: "Té de frutilla", categoria: "bebidas-calientes", precio: 2000, descripcion: "", imagen: "img/c5.png" },
  { id: 6, nombre: "Té negro", categoria: "bebidas-calientes", precio: 1500, descripcion: "", imagen: "img/c6.png" },
  { id: 7, nombre: "Té verde", categoria: "bebidas-calientes", precio: 1800, descripcion: "", imagen: "img/c7.png" },
  { id: 8, nombre: "Chocolate", categoria: "bebidas-calientes", precio: 3000, descripcion: "", imagen: "img/c8.png" },
  { id: 9, nombre: "Capuchino", categoria: "bebidas-calientes", precio: 4000, descripcion: "", imagen: "img/c9.png" },

  { id: 10, nombre: "Batido", categoria: "bebidas-frias", precio: 4000, descripcion: "", imagen: "img/f1.png" },
  { id: 11, nombre: "Licuado", categoria: "bebidas-frias", precio: 3000, descripcion: "", imagen: "img/f2.png" },
  { id: 12, nombre: "Té frío", categoria: "bebidas-frias", precio: 1500, descripcion: "", imagen: "img/f3.png" },
  { id: 13, nombre: "Latte helado", categoria: "bebidas-frias", precio: 2800, descripcion: "", imagen: "img/f4.png" },
  { id: 14, nombre: "Frappé de café", categoria: "bebidas-frias", precio: 3000, descripcion: "", imagen: "img/f5.png" },
  { id: 15, nombre: "Americano helado", categoria: "bebidas-frias", precio: 2000, descripcion: "", imagen: "img/f6.png" },
  { id: 16, nombre: "Smoothie de frutilla", categoria: "bebidas-frias", precio: 4000, descripcion: "", imagen: "img/f7.png" },
  { id: 17, nombre: "Matcha frío", categoria: "bebidas-frias", precio: 5000, descripcion: "", imagen: "img/f8.png" },
  { id: 18, nombre: "Bebida de fresa", categoria: "bebidas-frias", precio: 2000, descripcion: "", imagen: "img/f9.png" },

  { id: 19, nombre: "Macarons", categoria: "postres-dulces", precio: 2000, descripcion: "Relleno de pistacho o de frutilla.", imagen: "img/d9.png" },
  { id: 20, nombre: "Croissant", categoria: "postres-dulces", precio: 1500, descripcion: "Con chocolate o con frutos rojos.", imagen: "img/d8.png" },
  { id: 21, nombre: "Palmeritas", categoria: "postres-dulces", precio: 1600, descripcion: "Con azúcar o con baño de chocolate.", imagen: "img/d7.png" },
  { id: 22, nombre: "Galletitas de chocolate", categoria: "postres-dulces", precio: 2000, descripcion: "Con chips de chocolate o con relleno de chocolate.", imagen: "img/d6.png" },
  { id: 23, nombre: "Panqueques", categoria: "postres-dulces", precio: 1500, descripcion: "Con nutella y banana o con miel y arándanos.", imagen: "img/d5.png" },
  { id: 24, nombre: "Galletitas glaseadas", categoria: "postres-dulces", precio: 1600, descripcion: "Con glaseado de azúcar o de buttercream.", imagen: "img/d4.png" },
  { id: 25, nombre: "Croissant rellenos", categoria: "postres-dulces", precio: 2000, descripcion: "Con arándanos y banana o con frambuesa y banana.", imagen: "img/d3.png" },
  { id: 26, nombre: "Wafles", categoria: "postres-dulces", precio: 1500, descripcion: "Con miel, arándanos y frutos secos o con dulce de leche y banana.", imagen: "img/d2.png" },
  { id: 27, nombre: "Pepitas", categoria: "postres-dulces", precio: 1600, descripcion: "Rellena de membrillo.", imagen: "img/d1.png" },

  { id: 28, nombre: "Medialuna", categoria: "postres-salados", precio: 1800, descripcion: "Rellena de jamón y queso o de salame y queso.", imagen: "img/s1.png" },
  { id: 29, nombre: "Croissant clásico", categoria: "postres-salados", precio: 1900, descripcion: "Jamón, queso, tomate y lechuga o salame, queso, tomate y palta.", imagen: "img/s2.png" },
  { id: 30, nombre: "Croissant gourmet", categoria: "postres-salados", precio: 1600, descripcion: "Pavo, queso, tomate, huevo y lechuga o palta, queso, tomate, huevo y rúcula.", imagen: "img/s3.png" },
  { id: 31, nombre: "Bagel", categoria: "postres-salados", precio: 1600, descripcion: "Queso, tocino y huevo o jamón, huevo y queso crema.", imagen: "img/s4.png" },
  { id: 32, nombre: "Sanguche", categoria: "postres-salados", precio: 1600, descripcion: "Pavo, queso, tomate, huevo y lechuga o jamón, queso, palta, huevo y rúcula.", imagen: "img/s5.png" },
  { id: 33, nombre: "Tostadas", categoria: "postres-salados", precio: 1600, descripcion: "Con huevo, jamón y palta o con pavo, queso y rúcula.", imagen: "img/s6.png" },
  { id: 34, nombre: "Pan", categoria: "postres-salados", precio: 1600, descripcion: "", imagen: "img/s7.png" },
  { id: 35, nombre: "Sanguche de miga", categoria: "postres-salados", precio: 1600, descripcion: "Lechuga y queso o jamón y queso.", imagen: "img/s8.png" },
  { id: 36, nombre: "Chipita", categoria: "postres-salados", precio: 1600, descripcion: "", imagen: "img/s9.png" }
];

// Los ids de los productos que se muestran como "recomendados" en el inicio
const recomendados = [2, 16, 19, 26];


// Guardar y lee del navegador
function guardar(clave, valor) {
  localStorage.setItem(clave, JSON.stringify(valor));
}

function cargar(clave, valorPorDefecto) {
  const texto = localStorage.getItem(clave);
  if (texto === null) {
    return valorPorDefecto; // todavía no hay nada guardado
  }
  return JSON.parse(texto);
}

// Hace una copia de un array para no modificar el original
function copiar(lista) {
  return JSON.parse(JSON.stringify(lista));
}

// Las tres listas que usa toda la página
let productos = cargar("productos", copiar(productosIniciales));
let carrito = cargar("carrito", []); // cada elemento: { id, cantidad }
let pedidos = cargar("pedidos", []);

// Funciones de ayuda

// 3000 -> "$3.000"
function formatearPrecio(numero) {
  return "$" + numero.toLocaleString("es-AR");
}

// Pasa a minúsculas y quita tildes (sirve para buscar)
function sinTildes(texto) {
  return texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

// Evita que un texto escrito por el usuario rompa el HTML (por ejemplo "<b>")
function escapar(texto) {
  return String(texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

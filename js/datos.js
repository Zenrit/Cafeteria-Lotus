const categorias = {
  "bebidas-calientes": { nombre: "Bebidas calientes", emoji: "☕" },
  "bebidas-frias": { nombre: "Bebidas frías", emoji: "🧊" },
  "postres-dulces": { nombre: "Postres dulces", emoji: "🍰" },
  "postres-salados": { nombre: "Snacks salados", emoji: "🥪" }
};

const recomendados = [2, 16, 19, 26];

async function pedir(url, datos) {
  let opciones = {};
  if (datos !== undefined) {
    opciones = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos)
    };
  }

  let respuesta;
  try {
    respuesta = await fetch(url, opciones);
  } catch (error) {
    throw new Error("No se pudo conectar con el servidor. ¿Está encendido XAMPP y abriste la página desde http://localhost?");
  }

  let resultado;
  try {
    resultado = await respuesta.json();
  } catch (error) {
    throw new Error("El servidor no respondió.");
  }

  if (!respuesta.ok) {
    throw new Error(resultado.error || "Error del servidor");
  }
  return resultado;
}

let productos = [];

async function cargarProductos() {
  productos = await pedir("php/productos.php?accion=listar");
}

function guardar(clave, valor) {
  localStorage.setItem(clave, JSON.stringify(valor));
}

function cargar(clave, valorPorDefecto) {
  const texto = localStorage.getItem(clave);
  if (texto === null) {
    return valorPorDefecto;
  }
  return JSON.parse(texto);
}

let carrito = cargar("carrito", []);


// Funciones para formato.

function formatearPrecio(numero) {
  return "$" + numero.toLocaleString("es-AR");
}

function sinTildes(texto) {
  return texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function escapar(texto) {
  return String(texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

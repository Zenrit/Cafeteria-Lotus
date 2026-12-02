
// GESTIÓN: agregar, editar y eliminar productos + ver pedidos

const formProducto = document.getElementById("form-producto");
const tablaProductos = document.getElementById("tabla-productos");
const listaPedidos = document.getElementById("lista-pedidos");

// null = estamos agregando un producto nuevo
// un número = estamos editando el producto con ese id
let idEditando = null;

// Llenamos el <select> de categorías usando el objeto "categorias"
for (const id in categorias) {
  const opcion = '<option value="' + id + '">' + categorias[id].nombre + "</option>";
  document.getElementById("categoria").insertAdjacentHTML("beforeend", opcion);
  document.getElementById("filtro-gestion").insertAdjacentHTML("beforeend", opcion);
}


// Muestra la tabla de productos (con búsqueda y filtro)

function mostrarTabla() {
  const texto = sinTildes(document.getElementById("buscar-gestion").value.trim());
  const categoria = document.getElementById("filtro-gestion").value;

  const lista = productos.filter(function (p) {
    const coincideTexto = sinTildes(p.nombre).includes(texto);
    const coincideCategoria = categoria === "todas" || p.categoria === categoria;
    return coincideTexto && coincideCategoria;
  });

  let filas = "";
  lista.forEach(function (p) {
    filas += `
      <tr>
        <td>${escapar(p.nombre)}</td>
        <td>${categorias[p.categoria].nombre}</td>
        <td>${formatearPrecio(p.precio)}</td>
        <td>
          <button class="boton boton-chico" onclick="editarProducto(${p.id})">Editar</button>
          <button class="boton boton-chico boton-rojo" onclick="eliminarProducto(${p.id})">Eliminar</button>
        </td>
      </tr>`;
  });

  if (lista.length === 0) {
    filas = '<tr><td colspan="4">No hay productos para mostrar.</td></tr>';
  }
  tablaProductos.innerHTML = filas;
  document.getElementById("contador").textContent = lista.length + " de " + productos.length + " productos";
}


// Agregar o editar (el mismo formulario sirve para las dos cosas)

formProducto.addEventListener("submit", function (evento) {
  evento.preventDefault();

  const nombre = formProducto.nombre.value.trim();
  const categoria = formProducto.categoria.value;
  const precio = Number(formProducto.precio.value);
  const descripcion = formProducto.descripcion.value.trim();
  const imagen = formProducto.imagen.value.trim();

  // Se revisa una cosa por vez y se muestra el primer error
  let error = "";
  if (nombre.length < 2 || nombre.length > 40) {
    error = "El nombre debe tener entre 2 y 40 caracteres.";
  } else if (categoria === "") {
    error = "Elegí una categoría.";
  } else if (!Number.isInteger(precio) || precio < 100 || precio > 100000) {
    error = "El precio debe ser un número entero entre 100 y 100000.";
  } else if (descripcion.length > 100) {
    error = "La descripción puede tener hasta 100 caracteres.";
  } else if (imagen !== "" && !/^img\/[A-Za-z0-9_.\/-]+\.(png|jpg|jpeg|webp)$/i.test(imagen)) {
    error = "La imagen debe ser una ruta como img/torta.png (o dejala vacía).";
  } else if (nombreRepetido(nombre, categoria)) {
    error = "Ya existe un producto con ese nombre en esa categoría.";
  }

  document.getElementById("error-producto").textContent = error;
  if (error !== "") {
    return; // no se guarda nada
  }

  if (idEditando === null) {
    // Creamos un objeto nuevo y lo sumamos al array
    productos.push({
      id: nuevoId(),
      nombre: nombre,
      categoria: categoria,
      precio: precio,
      descripcion: descripcion,
      imagen: imagen
    });
    mostrarAviso("Producto agregado");
  } else {
    // Buscamos el producto y le cambiamos los datos
    const p = productos.find(function (producto) {
      return producto.id === idEditando;
    });
    p.nombre = nombre;
    p.categoria = categoria;
    p.precio = precio;
    p.descripcion = descripcion;
    p.imagen = imagen;
    mostrarAviso("Cambios guardados");
  }

  guardar("productos", productos);
  cancelarEdicion();
  mostrarTabla();
});

// Esto es por si hay otro producto con el mismo nombre en la misma categoría
function nombreRepetido(nombre, categoria) {
  return productos.some(function (p) {
    return p.id !== idEditando &&
           p.categoria === categoria &&
           sinTildes(p.nombre) === sinTildes(nombre);
  });
}

// El id nuevo es el más grande que existe + 1
function nuevoId() {
  let mayor = 0;
  productos.forEach(function (p) {
    if (p.id > mayor) {
      mayor = p.id;
    }
  });
  return mayor + 1;
}


// Pasa los datos del producto al formulario

function editarProducto(id) {
  const p = productos.find(function (producto) {
    return producto.id === id;
  });

  idEditando = id;
  formProducto.nombre.value = p.nombre;
  formProducto.categoria.value = p.categoria;
  formProducto.precio.value = p.precio;
  formProducto.descripcion.value = p.descripcion;
  formProducto.imagen.value = p.imagen;

  document.getElementById("titulo-form").textContent = "Editando: " + p.nombre;
  document.getElementById("boton-guardar").textContent = "Guardar cambios";
  document.getElementById("boton-cancelar").hidden = false;
  document.getElementById("error-producto").textContent = "";
  formProducto.scrollIntoView({ behavior: "smooth" });
}

// Vuelve el formulario al modo "agregar"
function cancelarEdicion() {
  idEditando = null;
  formProducto.reset();
  document.getElementById("titulo-form").textContent = "Nuevo producto";
  document.getElementById("boton-guardar").textContent = "Agregar producto";
  document.getElementById("boton-cancelar").hidden = true;
  document.getElementById("error-producto").textContent = "";
}


// Eliminar

function eliminarProducto(id) {
  const p = productos.find(function (producto) {
    return producto.id === id;
  });

  if (confirm("¿Eliminar " + p.nombre + " del menú?")) {
    productos = productos.filter(function (producto) {
      return producto.id !== id;
    });
    guardar("productos", productos);
    if (idEditando === id) {
      cancelarEdicion();
    }
    mostrarTabla();
  }
}

function restaurarMenu() {
  if (confirm("Se borran tus cambios y vuelve el menú original. ¿Seguro?")) {
    productos = copiar(productosIniciales);
    guardar("productos", productos);
    cancelarEdicion();
    mostrarTabla();
  }
}


// Se muestran los pedidos que se hicieron desde el carrito

function mostrarPedidos() {
  let html = "";

  pedidos.forEach(function (pedido) {
    let detalle = "";
    pedido.items.forEach(function (item) {
      detalle += "<li>" + item.cantidad + " × " + escapar(item.nombre) + " (" + formatearPrecio(item.precio * item.cantidad) + ")</li>";
    });

    html += `
      <article class="pedido">
        <h3>Pedido #${pedido.numero}</h3>
        <p><small>${pedido.fecha}</small></p>
        <p>${escapar(pedido.nombre)} - ${escapar(pedido.telefono)}<br>Sucursal ${escapar(pedido.sucursal)}</p>
        <ul>${detalle}</ul>
        <p><strong>Total: ${formatearPrecio(pedido.total)}</strong></p>
        <button class="boton boton-chico boton-rojo" onclick="eliminarPedido(${pedido.numero})">Eliminar</button>
      </article>`;
  });

  if (pedidos.length === 0) {
    html = '<p class="vacio">Todavía no hay pedidos. Cuando alguien confirme una compra, aparece acá.</p>';
  }
  listaPedidos.innerHTML = html;
}

function eliminarPedido(numero) {
  if (confirm("¿Eliminar el pedido #" + numero + "?")) {
    pedidos = pedidos.filter(function (pedido) {
      return pedido.numero !== numero;
    });
    guardar("pedidos", pedidos);
    mostrarPedidos();
  }
}


// EVENTOS y arranque

document.getElementById("buscar-gestion").addEventListener("input", mostrarTabla);
document.getElementById("filtro-gestion").addEventListener("change", mostrarTabla);
document.getElementById("boton-cancelar").addEventListener("click", cancelarEdicion);
document.getElementById("boton-restaurar").addEventListener("click", restaurarMenu);

mostrarTabla();
mostrarPedidos();

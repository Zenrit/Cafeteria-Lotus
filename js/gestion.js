const formProducto = document.getElementById("form-producto");
const tablaProductos = document.getElementById("tabla-productos");
const listaPedidos = document.getElementById("lista-pedidos");

let pedidos = [];

let idEditando = null;

for (const id in categorias) {
  const opcion = '<option value="' + id + '">' + categorias[id].nombre + "</option>";
  document.getElementById("categoria").insertAdjacentHTML("beforeend", opcion);
  document.getElementById("filtro-gestion").insertAdjacentHTML("beforeend", opcion);
}

function mostrarErrorGeneral(error) {
  document.getElementById("error-producto").textContent = error.message;
}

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

async function actualizarProductos() {
  await cargarProductos();
  mostrarTabla();
}

formProducto.addEventListener("submit", async function (evento) {
  evento.preventDefault();

  const nombre = formProducto.nombre.value.trim();
  const categoria = formProducto.categoria.value;
  const precio = Number(formProducto.precio.value);
  const descripcion = formProducto.descripcion.value.trim();
  const imagen = formProducto.imagen.value.trim();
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
    return; 
  }

  const producto = {
    nombre: nombre,
    categoria: categoria,
    precio: precio,
    descripcion: descripcion,
    imagen: imagen
  };

  try {
    if (idEditando === null) {
      await pedir("php/productos.php?accion=agregar", producto);
      mostrarAviso("Producto agregado");
    } else {
      producto.id = idEditando;
      await pedir("php/productos.php?accion=editar", producto);
      mostrarAviso("Cambios guardados");
    }
    cancelarEdicion();
    await actualizarProductos();
  } catch (fallo) {
    mostrarErrorGeneral(fallo);
  }
});

function nombreRepetido(nombre, categoria) {
  return productos.some(function (p) {
    return p.id !== idEditando &&
           p.categoria === categoria &&
           sinTildes(p.nombre) === sinTildes(nombre);
  });
}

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

function cancelarEdicion() {
  idEditando = null;
  formProducto.reset();
  document.getElementById("titulo-form").textContent = "Nuevo producto";
  document.getElementById("boton-guardar").textContent = "Agregar producto";
  document.getElementById("boton-cancelar").hidden = true;
  document.getElementById("error-producto").textContent = "";
}

async function eliminarProducto(id) {
  const p = productos.find(function (producto) {
    return producto.id === id;
  });

  if (confirm("¿Eliminar " + p.nombre + " del menú?")) {
    try {
      await pedir("php/productos.php?accion=eliminar", { id: id });
      if (idEditando === id) {
        cancelarEdicion();
      }
      await actualizarProductos();
      mostrarAviso("Producto eliminado");
    } catch (fallo) {
      mostrarErrorGeneral(fallo);
    }
  }
}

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
    html = '<p class="vacio">Todavía no hay pedidos.</p>';
  }
  listaPedidos.innerHTML = html;
}

async function actualizarPedidos() {
  pedidos = await pedir("php/pedidos.php?accion=listar");
  mostrarPedidos();
}

async function eliminarPedido(numero) {
  if (confirm("¿Eliminar el pedido #" + numero + "?")) {
    try {
      await pedir("php/pedidos.php?accion=eliminar", { numero: numero });
      await actualizarPedidos();
    } catch (fallo) {
      mostrarErrorGeneral(fallo);
    }
  }
}

document.getElementById("buscar-gestion").addEventListener("input", mostrarTabla);
document.getElementById("filtro-gestion").addEventListener("change", mostrarTabla);
document.getElementById("boton-cancelar").addEventListener("click", cancelarEdicion);

async function iniciar() {
  try {
    await actualizarProductos();
    await actualizarPedidos();
  } catch (error) {
    mostrarErrorGeneral(error);
    tablaProductos.innerHTML = '<tr><td colspan="4">No se pudieron cargar los productos.</td></tr>';
    listaPedidos.innerHTML = '<p class="vacio">No se pudieron cargar los pedidos.</p>';
  }
}

iniciar();

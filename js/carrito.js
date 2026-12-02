// ============================================================
// CARRITO: panel lateral, cantidades y confirmación del pedido
// Este archivo se carga en TODAS las páginas.
// ============================================================

// Se agrega a la página el HTML del panel del carrito y un aviso chiquito
document.body.insertAdjacentHTML("beforeend", `
  <div id="fondo-carrito" onclick="cerrarCarrito()"></div>

  <aside id="panel-carrito" aria-label="Carrito de compras">
    <div class="panel-cabecera">
      <h2>Tu carrito</h2>
      <button class="boton-cerrar" onclick="cerrarCarrito()" aria-label="Cerrar carrito">✕</button>
    </div>

    <div id="carrito-lista"></div>
    <p id="carrito-total"></p>

    <form id="form-pedido" novalidate>
      <h3>Tus datos</h3>
      <label>Nombre <input type="text" id="pedido-nombre"></label>
      <label>Teléfono <input type="text" id="pedido-telefono"></label>
      <label>Sucursal
        <select id="pedido-sucursal">
          <option value="">Elegí una sucursal</option>
          <option>Libertad</option>
          <option>Quilmes</option>
          <option>Morón</option>
          <option>San Antonio de Padua</option>
        </select>
      </label>
      <p id="error-pedido" class="error"></p>
      <button type="submit" class="boton boton-oscuro">Confirmar pedido</button>
      <p class="nota">El pago se hace en el local.</p>
    </form>

    <p id="mensaje-pedido"></p>
  </aside>

  <div id="aviso"></div>
`);

const panelCarrito = document.getElementById("panel-carrito");
const fondoCarrito = document.getElementById("fondo-carrito");
const formPedido = document.getElementById("form-pedido");

// ------------------------------------------------------------
// Abrir y cerrar el panel (se le agrega o quita la clase "abierto")
// ------------------------------------------------------------
function abrirCarrito() {
  document.getElementById("mensaje-pedido").textContent = "";
  mostrarCarrito();
  panelCarrito.classList.add("abierto");
  fondoCarrito.classList.add("abierto");
}

function cerrarCarrito() {
  panelCarrito.classList.remove("abierto");
  fondoCarrito.classList.remove("abierto");
}

// Mensaje corto que aparece abajo y se va solo a los 2 segundos
function mostrarAviso(texto) {
  const aviso = document.getElementById("aviso");
  aviso.textContent = texto;
  aviso.classList.add("visible");
  setTimeout(function () {
    aviso.classList.remove("visible");
  }, 2000);
}

// ------------------------------------------------------------
// Modificar el carrito
// ------------------------------------------------------------
function agregarAlCarrito(id) {
  // ¿Ya está en el carrito? Entonces solo sumamos 1
  const item = carrito.find(function (i) {
    return i.id === id;
  });

  if (item) {
    item.cantidad = item.cantidad + 1;
  } else {
    carrito.push({ id: id, cantidad: 1 });
  }

  guardar("carrito", carrito);
  actualizarContador();
  mostrarAviso("Agregado al carrito");
}

function cambiarCantidad(id, cambio) {
  const item = carrito.find(function (i) {
    return i.id === id;
  });
  item.cantidad = item.cantidad + cambio;

  // Si queda en 0, se saca del carrito
  if (item.cantidad < 1) {
    quitarDelCarrito(id);
    return;
  }
  guardar("carrito", carrito);
  mostrarCarrito();
}

function quitarDelCarrito(id) {
  carrito = carrito.filter(function (i) {
    return i.id !== id;
  });
  guardar("carrito", carrito);
  mostrarCarrito();
}

// ------------------------------------------------------------
// Dibujar el carrito
// ------------------------------------------------------------
function actualizarContador() {
  let total = 0;
  carrito.forEach(function (i) {
    total = total + i.cantidad;
  });
  document.getElementById("cantidad-carrito").textContent = total;
}

function mostrarCarrito() {
  // Si un producto se eliminó desde Gestión, lo sacamos del carrito
  carrito = carrito.filter(function (i) {
    return productos.some(function (p) {
      return p.id === i.id;
    });
  });
  guardar("carrito", carrito);

  let html = "";
  let total = 0;

  carrito.forEach(function (i) {
    const p = productos.find(function (producto) {
      return producto.id === i.id;
    });
    const subtotal = p.precio * i.cantidad;
    total = total + subtotal;

    html += `
      <div class="item-carrito">
        <div>
          <strong>${escapar(p.nombre)}</strong><br>
          <small>${formatearPrecio(p.precio)} c/u</small>
        </div>
        <div class="cantidad">
          <button onclick="cambiarCantidad(${p.id}, -1)" aria-label="Restar uno">−</button>
          <span>${i.cantidad}</span>
          <button onclick="cambiarCantidad(${p.id}, 1)" aria-label="Sumar uno">+</button>
        </div>
        <strong>${formatearPrecio(subtotal)}</strong>
        <button class="quitar" onclick="quitarDelCarrito(${p.id})">Quitar</button>
      </div>`;
  });

  if (carrito.length === 0) {
    html = '<p class="vacio">Tu carrito está vacío. Elegí algo del menú.</p>';
  }

  document.getElementById("carrito-lista").innerHTML = html;
  document.getElementById("carrito-total").textContent =
    carrito.length === 0 ? "" : "Total: " + formatearPrecio(total);

  // El formulario solo se ve si hay algo en el carrito
  formPedido.hidden = carrito.length === 0;
  actualizarContador();
}

// ------------------------------------------------------------
// Confirmar el pedido (con validación)
// ------------------------------------------------------------
formPedido.addEventListener("submit", function (evento) {
  evento.preventDefault(); // evita que la página se recargue

  const nombre = document.getElementById("pedido-nombre").value.trim();
  const telefono = document.getElementById("pedido-telefono").value.trim();
  const sucursal = document.getElementById("pedido-sucursal").value;

  // VALIDACIÓN: si algo está mal, mostramos el error y no seguimos
  let error = "";
  if (nombre.length < 2) {
    error = "Escribí tu nombre (mínimo 2 letras).";
  } else if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]+$/.test(nombre)) {
    error = "El nombre solo puede tener letras.";
  } else if (!/^[0-9 +-]{8,15}$/.test(telefono)) {
    error = "El teléfono debe tener entre 8 y 15 números.";
  } else if (sucursal === "") {
    error = "Elegí una sucursal.";
  }

  document.getElementById("error-pedido").textContent = error;
  if (error !== "") {
    return;
  }

  // Todo bien: armamos el pedido
  let numero = 1;
  pedidos.forEach(function (p) {
    if (p.numero >= numero) {
      numero = p.numero + 1;
    }
  });

  const items = [];
  let total = 0;
  carrito.forEach(function (i) {
    const p = productos.find(function (producto) {
      return producto.id === i.id;
    });
    items.push({ nombre: p.nombre, precio: p.precio, cantidad: i.cantidad });
    total = total + p.precio * i.cantidad;
  });

  pedidos.unshift({
    numero: numero,
    fecha: new Date().toLocaleString("es-AR"),
    nombre: nombre,
    telefono: telefono,
    sucursal: sucursal,
    items: items,
    total: total
  });
  guardar("pedidos", pedidos);

  // Vaciamos el carrito y avisamos
  carrito = [];
  guardar("carrito", carrito);
  formPedido.reset();
  mostrarCarrito();
  document.getElementById("mensaje-pedido").textContent =
    "¡Gracias, " + nombre + "! Tu pedido #" + numero + " fue recibido. Te esperamos en " + sucursal + ".";
});

// Al cargar cada página, mostramos la cantidad en el botón del carrito
actualizarContador();

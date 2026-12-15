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

async function abrirCarrito() {
  document.getElementById("mensaje-pedido").textContent = "";
  panelCarrito.classList.add("abierto");
  fondoCarrito.classList.add("abierto");

  try {
    await cargarProductos();
    mostrarCarrito();
  } catch (error) {
    document.getElementById("carrito-lista").innerHTML =
      '<p class="vacio">' + escapar(error.message) + "</p>";
    document.getElementById("carrito-total").textContent = "";
    formPedido.hidden = true;
  }
}

function cerrarCarrito() {
  panelCarrito.classList.remove("abierto");
  fondoCarrito.classList.remove("abierto");
}

function mostrarAviso(texto) {
  const aviso = document.getElementById("aviso");
  aviso.textContent = texto;
  aviso.classList.add("visible");
  setTimeout(function () {
    aviso.classList.remove("visible");
  }, 2000);
}

function agregarAlCarrito(id) {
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

function actualizarContador() {
  let total = 0;
  carrito.forEach(function (i) {
    total = total + i.cantidad;
  });
  document.getElementById("cantidad-carrito").textContent = total;
}

function mostrarCarrito() {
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

  formPedido.hidden = carrito.length === 0;
  actualizarContador();
}

formPedido.addEventListener("submit", async function (evento) {
  evento.preventDefault(); // evita que la página se recargue

  const nombre = document.getElementById("pedido-nombre").value.trim();
  const telefono = document.getElementById("pedido-telefono").value.trim();
  const sucursal = document.getElementById("pedido-sucursal").value;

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

  try {
    const respuesta = await pedir("php/pedidos.php?accion=crear", {
      nombre: nombre,
      telefono: telefono,
      sucursal: sucursal,
      items: carrito
    });

    carrito = [];
    guardar("carrito", carrito);
    formPedido.reset();
    mostrarCarrito();
    document.getElementById("mensaje-pedido").textContent =
      "¡Gracias, " + nombre + "! Tu pedido #" + respuesta.numero + " fue recibido. Te esperamos en " + sucursal + ".";
  } catch (fallo) {
    document.getElementById("error-pedido").textContent = fallo.message;
  }
});

actualizarContador();

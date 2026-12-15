const listaProductos = document.getElementById("lista-productos");
const campoBuscar = document.getElementById("buscar");
const filtroCategoria = document.getElementById("filtro-categoria");

function dibujarProducto(p) {
  const emoji = categorias[p.categoria].emoji;
  let foto = '<span class="emoji">' + emoji + "</span>";
  if (p.imagen !== "") {
    foto = '<img src="' + escapar(p.imagen) + '" alt="' + escapar(p.nombre) + '" ' +
           "onerror=\"this.outerHTML='<span class=emoji>" + emoji + "</span>'\">";
  }

  return `
    <article class="tarjeta">
      <div class="foto">${foto}</div>
      <h3>${escapar(p.nombre)}</h3>
      <p class="precio">${formatearPrecio(p.precio)}</p>
      <p class="detalle">${escapar(p.descripcion)}</p>
      <button class="boton boton-oscuro" onclick="agregarAlCarrito(${p.id})">Agregar al carrito</button>
    </article>`;
}

function mostrarProductos() {
  if (listaProductos === null) {
    return;
  }
  let lista = productos;
  const categoriaPagina = listaProductos.dataset.categoria;

  if (categoriaPagina) {
    lista = lista.filter(function (p) {
      return p.categoria === categoriaPagina;
    });
  }

  if (listaProductos.dataset.modo === "recomendados") {
    lista = lista.filter(function (p) {
      return recomendados.includes(p.id);
    });
  }

  if (filtroCategoria !== null && filtroCategoria.value !== "todas") {
    lista = lista.filter(function (p) {
      return p.categoria === filtroCategoria.value;
    });
  }

  if (campoBuscar !== null && campoBuscar.value.trim() !== "") {
    const texto = sinTildes(campoBuscar.value.trim());
    lista = lista.filter(function (p) {
      return sinTildes(p.nombre + " " + p.descripcion).includes(texto);
    });
  }

  if (lista.length === 0) {
    listaProductos.innerHTML = '<p class="vacio">No encontramos productos.</p>';
  } else {
    listaProductos.innerHTML = lista.map(dibujarProducto).join("");
  }
}

if (campoBuscar !== null) {
  campoBuscar.addEventListener("input", mostrarProductos);
}
if (filtroCategoria !== null) {
  filtroCategoria.addEventListener("change", mostrarProductos);
}

async function iniciar() {
  if (listaProductos === null) {
    return;
  }
  try {
    await cargarProductos();
    mostrarProductos();
  } catch (error) {
    listaProductos.innerHTML = '<p class="vacio">' + escapar(error.message) + "</p>";
  }
}

iniciar();

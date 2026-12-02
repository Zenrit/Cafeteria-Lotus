// Dibuja los productos y permite buscar y filtrar

// Elementos de la página (algunos solo existen en ciertas páginas)
const listaProductos = document.getElementById("lista-productos");
const campoBuscar = document.getElementById("buscar");
const filtroCategoria = document.getElementById("filtro-categoria");

// Crea el HTML de un producto
function dibujarProducto(p) {
  const emoji = categorias[p.categoria].emoji;

  // Si no hay foto (o no se encuentra), se muestra el emoji de la categoría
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

// Elige qué productos mostrar según la página, el buscador y el filtro
function mostrarProductos() {
  if (listaProductos === null) {
    return; // esta página no tiene lista de productos
  }

  let lista = productos;

  // 1. Página de una categoría 
  const categoriaPagina = listaProductos.dataset.categoria;
  if (categoriaPagina) {
    lista = lista.filter(function (p) {
      return p.categoria === categoriaPagina;
    });
  }

  // 2. Página de inicio: solo los recomendados
  if (listaProductos.dataset.modo === "recomendados") {
    lista = lista.filter(function (p) {
      return recomendados.includes(p.id);
    });
  }

  // 3. Filtro por categoría
  if (filtroCategoria !== null && filtroCategoria.value !== "todas") {
    lista = lista.filter(function (p) {
      return p.categoria === filtroCategoria.value;
    });
  }

  // 4. Buscador de texto
  if (campoBuscar !== null && campoBuscar.value.trim() !== "") {
    const texto = sinTildes(campoBuscar.value.trim());
    lista = lista.filter(function (p) {
      return sinTildes(p.nombre + " " + p.descripcion).includes(texto);
    });
  }

  // Dibujar el resultado
  if (lista.length === 0) {
    listaProductos.innerHTML = '<p class="vacio">No encontramos productos. Probá con otra palabra.</p>';
  } else {
    listaProductos.innerHTML = lista.map(dibujarProducto).join("");
  }
}

// Cada vez que se escribe o se cambia el filtro, se vuelve a dibujar
if (campoBuscar !== null) {
  campoBuscar.addEventListener("input", mostrarProductos);
}
if (filtroCategoria !== null) {
  filtroCategoria.addEventListener("change", mostrarProductos);
}

mostrarProductos();

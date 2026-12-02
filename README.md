# Lotus Rosse - Cafetería

Sitio web con menú, carrito de compras y panel de gestión.
Solo usa HTML, CSS y JavaScript: no hay que instalar nada. Abrí `index.html` en el navegador.

## Archivos

```
index.html, menu.html, bebidas-calientes.html, bebidas-frias.html,
postres-dulces.html, postres-salados.html, sucursales.html, contacto.html
gestion.html        -> panel para agregar, editar y eliminar productos

css/index.css       -> todos los estilos (colores en las variables de arriba)

js/datos.js         -> los datos (arrays y objetos) y guardar/leer del navegador
js/menu.js          -> dibuja los productos, buscador y filtro
js/carrito.js       -> carrito, validación del pedido y confirmación
js/gestion.js       -> alta, edición y baja de productos, y lista de pedidos
js/contacto.js      -> validación del formulario de contacto

img/                -> logo y fotos
```

## Dónde está cada condición

| Condición | Dónde |
| --- | --- |
| 1. Registrar con formularios | `gestion.html` (producto), carrito (pedido), `contacto.html` |
| 2. Mostrar los registros | `mostrarTabla()` y `mostrarPedidos()` en `gestion.js`; `mostrarProductos()` en `menu.js` |
| 3. Editar y eliminar | `editarProducto()`, `eliminarProducto()`, `eliminarPedido()` en `gestion.js` |
| 4. Búsqueda o filtro | `mostrarProductos()` en `menu.js` y `mostrarTabla()` en `gestion.js` |
| 5. Validar antes de guardar | evento `submit` en `gestion.js`, `carrito.js` y `contacto.js` (los `if / else if` con `error`) |
| 6. Arrays y objetos | `productos`, `carrito`, `pedidos` y `categorias` en `datos.js` |
| 7. Manipular el DOM | `innerHTML`, `textContent`, `classList` en todos los archivos JS |
| 8. Eventos | `onclick` en los botones; `addEventListener("submit" / "input" / "change")` |
| 9. Interfaz coherente | un solo `index.css` con las mismas variables de color |
| 10. Conservar al recargar | `guardar()` y `cargar()` en `datos.js` (localStorage) |

## Cómo explicarlo (orden sugerido)

1. **datos.js**: "Acá están los productos. Cada producto es un objeto (`id`, `nombre`, `categoria`, `precio`...) y todos juntos forman un array. Para que no se pierdan al recargar usamos `localStorage`: `guardar()` convierte la lista a texto con `JSON.stringify` y `cargar()` la vuelve a convertir con `JSON.parse`."
2. **menu.js**: "`mostrarProductos()` toma el array, lo filtra con `.filter()` según lo que se escribió en el buscador y la categoría elegida, y arma el HTML de cada tarjeta con `.map()`. Se vuelve a ejecutar cada vez que el usuario escribe (evento `input`)."
3. **carrito.js**: "El carrito es otro array con `{ id, cantidad }`. `agregarAlCarrito()` suma 1 si ya está o lo agrega si no. Al confirmar, primero se valida (nombre, teléfono, sucursal); si hay error se muestra y se corta con `return`. Si está todo bien se guarda un pedido y se vacía el carrito."
4. **gestion.js**: "El mismo formulario sirve para agregar y editar. La variable `idEditando` indica el modo: `null` es agregar, un número es editar. Eliminar usa `.filter()` para quedarse con todos menos ese producto."

## Palabras que conviene saber

- **Array**: lista de cosas `[ ... ]`. **Objeto**: cosa con datos `{ nombre: "Latte", precio: 3500 }`.
- **DOM**: la página vista por JavaScript. Con `document.getElementById("x")` se agarra un elemento y con `.innerHTML` o `.textContent` se cambia su contenido.
- **Evento**: algo que hace el usuario (click, escribir, enviar un formulario). `addEventListener` dice qué hacer cuando pasa.
- **`.filter()`**: se queda con los elementos que cumplen una condición. **`.map()`**: transforma cada elemento (acá, de objeto a HTML). **`.find()`**: busca un elemento.
- **localStorage**: memoria del navegador que no se borra al cerrar la página.

## Imágenes

Cada producto usa `img/c1.png`, `img/f1.png`, `img/d1.png`, `img/s1.png`, etc. (los mismos nombres de antes). Si una foto no está, se ve un emoji de la categoría. Copiá tus fotos a `img/` y aparecen solas. También se usan `l1.png` a `l4.png` para las sucursales.

## Notas

- Los datos se guardan en el navegador de cada persona. `gestion.html` no tiene usuario ni contraseña: es una demo escolar.
- Para volver al menú original: `gestion.html` → "Restaurar menú original".

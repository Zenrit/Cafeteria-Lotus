
// Revisa los datos antes de enviar el formulario


const formContacto = document.getElementById("form-contacto");

formContacto.addEventListener("submit", function (evento) {
  const nombre = formContacto.nombre.value.trim();
  const email = formContacto.email.value.trim();
  const mensaje = formContacto.mensaje.value.trim();

  let error = "";
  if (nombre.length < 2) {
    error = "Escribí tu nombre (mínimo 2 letras).";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    error = "El correo no parece válido. Ejemplo: nombre@correo.com";
  } else if (mensaje.length < 10) {
    error = "El mensaje debe tener al menos 10 caracteres.";
  }

  document.getElementById("error-contacto").textContent = error;
  if (error !== "") {
    evento.preventDefault(); // frena el envio si hay un error
  }
});

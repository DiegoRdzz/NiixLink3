let descuentoAplicado = null;

function toggleDescuentoBox(tipo = 'resumen') {
  const isCarrito = tipo === 'carrito';

  const box = document.getElementById(isCarrito ? 'descuentoBoxCarrito' : 'descuentoBox');
  const icono = document.getElementById(isCarrito ? 'flechaIconoCarrito' : 'flechaIcono');

  const otherBox = document.getElementById(!isCarrito ? 'descuentoBoxCarrito' : 'descuentoBox');
  const otherIcono = document.getElementById(!isCarrito ? 'flechaIconoCarrito' : 'flechaIcono');

  const visible = box.style.display === "block" || box.style.display === "flex";
  box.style.display = visible ? "none" : (isCarrito ? "block" : "flex");
  icono.classList.toggle("bi-chevron-down", visible);
  icono.classList.toggle("bi-chevron-up", !visible);

  otherBox.style.display = "none";
  otherIcono.classList.add("bi-chevron-down");
  otherIcono.classList.remove("bi-chevron-up");
}

// Nueva función auxiliar
function carritoTieneProductos() {
  const items = document.querySelectorAll(".item-carrito");
  return items.length > 0;
}

function aplicarCodigoDescuento(tipo = 'resumen') {
  const isCarrito = tipo === 'carrito';
  const inputId = isCarrito ? "codigoDescuentoInputCarrito" : "codigoDescuentoInput";
  const btnId = isCarrito ? "btnAplicarCodigoCarrito" : "btnAplicarCodigo";
  const textoId = isCarrito ? "codigoAplicadoTextoCarrito" : "codigoAplicadoTexto";
  const boxId = isCarrito ? "codigoAplicadoBoxCarrito" : "codigoAplicadoBox";
  const mensajeId = isCarrito ? "mensajeDescuentoCarrito" : "mensajeDescuento";

  const codigoInput = document.getElementById(inputId);
  const codigo = codigoInput.value.trim();

  // Prevención: si se intenta aplicar desde resumen con productos en el carrito
  if (!isCarrito && carritoTieneProductos()) {
    mostrarToast("Aplica el código desde el carrito si ya tienes productos agregados.", "error");
    return;
  }

  if (descuentoAplicado && descuentoAplicado.origen === tipo) {
    mostrarToast("Ya has aplicado un código de descuento.", "error");
    return;
  }

  if (codigo === '') {
    mostrarToast("Por favor ingresa un código.", "error");
    return;
  }

  fetch('../php/validar_codigo.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `codigo=${encodeURIComponent(codigo)}`
  })
    .then(res => res.json())
    .then(data => {
      if (data.valido) {
        mostrarToast(`¡Código aplicado! Tipo: ${data.tipo}, Valor: ${data.valor}`, "success");

        descuentoAplicado = {
          tipo: data.tipo,
          valor: parseFloat(data.valor),
          codigo: codigo,
          origen: tipo
        };

        if (isCarrito) {
          aplicarDescuentoVisualCarrito();
        } else {
          aplicarDescuentoVisual("seguidores");
        }

        codigoInput.style.display = "none";
        document.getElementById(btnId).style.display = "none";
        document.getElementById(textoId).textContent = `Código aplicado: ${codigo}`;
        document.getElementById(boxId).style.display = "inline-flex";
        document.getElementById(mensajeId).innerText = "";
      } else {
        mostrarToast(data.mensaje, "error");
        descuentoAplicado = null;
      }
    })
    .catch(() => {
      mostrarToast("Ocurrió un error al validar el código.", "error");
      descuentoAplicado = null;
    });
}

function eliminarCodigoDescuento(tipo = 'resumen') {
  descuentoAplicado = null;

  const isCarrito = tipo === 'carrito';
  const inputId = isCarrito ? "codigoDescuentoInputCarrito" : "codigoDescuentoInput";
  const btnId = isCarrito ? "btnAplicarCodigoCarrito" : "btnAplicarCodigo";
  const boxId = isCarrito ? "codigoAplicadoBoxCarrito" : "codigoAplicadoBox";
  const mensajeId = isCarrito ? "mensajeDescuentoCarrito" : "mensajeDescuento";

  const codigoInput = document.getElementById(inputId);
  codigoInput.disabled = false;
  codigoInput.value = "";
  codigoInput.style.display = "inline-block";

  document.getElementById(btnId).style.display = "inline-block";
  document.getElementById(boxId).style.display = "none";
  document.getElementById(mensajeId).innerText = "";

  if (isCarrito) {
    restaurarTotalesCarrito();
    mostrarToast("Código de descuento eliminado del carrito.", "info");
  } else {
    const section = "seguidores";
    const totalSpan = document.querySelector(`#${section}-content .resumen .line strong + span`);
    totalSpan.style.color = "";
    totalSpan.textContent = `MXN$${totalSpan.dataset.original}` || totalSpan.textContent;
    mostrarToast("Código de descuento eliminado.", "info");
  }
}

function aplicarDescuentoVisual(section) {
  if (!descuentoAplicado || descuentoAplicado.origen !== 'resumen') return;

  const totalSpan = document.querySelector(`#${section}-content .resumen .line strong + span`);
  let total = parseFloat(totalSpan.textContent.replace(/[^\d.]/g, ''));

  if (!totalSpan.dataset.original) {
    totalSpan.dataset.original = total.toFixed(2);
  }

  let nuevoTotal = total;

  if (descuentoAplicado.tipo === "porcentaje") {
    nuevoTotal = total * (1 - descuentoAplicado.valor / 100);
  } else if (descuentoAplicado.tipo === "monto") {
    nuevoTotal = Math.max(0, total - descuentoAplicado.valor);
  }

  totalSpan.textContent = `MXN$${nuevoTotal.toFixed(2)}`;
  totalSpan.style.color = "green";
}

function aplicarDescuentoVisualCarrito() {
  if (!descuentoAplicado || descuentoAplicado.origen !== 'carrito') return;

  const subtotalElem = document.getElementById("subtotal");
  const ivaElem = document.getElementById("iva");
  const totalElem = document.getElementById("totalFinal");

  let subtotal = parseFloat(subtotalElem.dataset.original || subtotalElem.textContent.replace(/[^\d.]/g, ''));

  if (!subtotalElem.dataset.original) {
    subtotalElem.dataset.original = subtotal.toFixed(2);
  }

  let nuevoSubtotal = subtotal;

  if (descuentoAplicado.tipo === "porcentaje") {
    nuevoSubtotal = subtotal * (1 - descuentoAplicado.valor / 100);
  } else if (descuentoAplicado.tipo === "monto") {
    nuevoSubtotal = Math.max(0, subtotal - descuentoAplicado.valor);
  }

  const iva = nuevoSubtotal * 0.16;
  const total = nuevoSubtotal + iva;

  subtotalElem.textContent = `MXN$${nuevoSubtotal.toFixed(2)}`;
  ivaElem.textContent = `MXN$${iva.toFixed(2)}`;
  totalElem.textContent = `MXN$${total.toFixed(2)}`;
  totalElem.style.color = "green";
}

function restaurarTotalesCarrito() {
  const subtotalElem = document.getElementById("subtotal");
  const ivaElem = document.getElementById("iva");
  const totalElem = document.getElementById("totalFinal");

  if (!subtotalElem.dataset.original) return;

  const subtotal = parseFloat(subtotalElem.dataset.original);
  const iva = subtotal * 0.16;
  const total = subtotal + iva;

  subtotalElem.textContent = `MXN$${subtotal.toFixed(2)}`;
  ivaElem.textContent = `MXN$${iva.toFixed(2)}`;
  totalElem.textContent = `MXN$${total.toFixed(2)}`;
  totalElem.style.color = "";
}

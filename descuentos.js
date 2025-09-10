// Variable global para saber si hay un descuento activo
let descuentoAplicado = null;

// Muestra toast de forma global
function mostrarToast(mensaje, tipo = "info") {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const toast = document.createElement("div");

  toast.className = "toast-" + tipo;
  toast.style.cssText = `
    background: white;
    color: #333;
    padding: 16px 24px;
    margin-top: 12px;
    border-left: 6px solid ${tipo === "error" ? "#e53935" : tipo === "success" ? "#43a047" : "#ff9800"};
    border-radius: 10px;
    box-shadow: 0 3px 10px rgba(0,0,0,0.2);
    font-size: 16px;
    min-width: 280px;
    max-width: 380px;
    animation: fadein 0.3s ease, fadeout 0.5s ease 2.5s;
    opacity: 1;
  `;
  toast.textContent = mensaje;

  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// ----------- CÓDIGO PARA MODAL DEL RESUMEN (Compra rápida) -----------

function abrirModalCodigo() {
  document.getElementById("modalCodigo").style.display = "flex";
}

function cerrarModalCodigo(event) {
  const modal = document.getElementById("modalCodigo");
  if (event.target === modal || event.target.classList.contains('cerrar-modal')) {
    modal.style.display = "none";
    document.getElementById("codigoDescuentoInput").value = "";
    document.getElementById("mensajeDescuento").innerText = "";
  }
}

function aplicarCodigoDescuento() {
  const input = document.getElementById("codigoDescuentoInput");
  const codigo = input?.value.trim() || "";

  if (descuentoAplicado) {
    mostrarToast("Ya has aplicado un código de descuento.", "error");
    return;
  }

  if (codigo === '') {
    mostrarToast("Por favor ingresa un código.", "error");
    return;
  }

  validarCodigoEnServidor(codigo, "resumen");
}

function aplicarDescuentoVisual(section) {
  const totalSpan = document.querySelector(`#${section}-content .resumen .line strong + span`);
  let total = parseFloat(totalSpan.textContent.replace(/[^\d.]/g, ''));

  if (!descuentoAplicado) return;

  let nuevoTotal = total;
  if (descuentoAplicado.tipo === "porcentaje") {
    nuevoTotal = total * (1 - descuentoAplicado.valor / 100);
  } else if (descuentoAplicado.tipo === "monto") {
    nuevoTotal = Math.max(0, total - descuentoAplicado.valor);
  }

  totalSpan.textContent = `MXN$${nuevoTotal.toFixed(2)}`;
  totalSpan.style.color = "green";
}

// ----------- CÓDIGO PARA CARRITO -----------

function toggleInputCodigoCarrito() {
  const seccion = document.getElementById("seccionCodigoCarrito");
  seccion.style.display = seccion.style.display === "none" ? "block" : "none";
}

function aplicarCodigoEnCarrito() {
  const input = document.getElementById("inputCodigoCarrito");
  const codigo = input?.value.trim() || "";

  if (descuentoAplicado) {
    mostrarToast("Ya has aplicado un código de descuento.", "error");
    return;
  }

  if (codigo === '') {
    mostrarToast("Por favor ingresa un código.", "error");
    return;
  }

  validarCodigoEnServidor(codigo, "carrito");
}

// ----------- LÓGICA UNIFICADA DE VALIDACIÓN EN EL SERVIDOR -----------

function validarCodigoEnServidor(codigo, origen) {
  fetch('../php/validar_codigo.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: `codigo=${encodeURIComponent(codigo)}`
  })
  .then(async res => {
    const text = await res.text();
    if (!res.ok) throw new Error("Respuesta no OK");

    const data = JSON.parse(text);
    if (data.valido) {
      mostrarToast(`¡Código aplicado! Tipo: ${data.tipo}, Valor: ${data.valor}`, "success");

      descuentoAplicado = {
        tipo: data.tipo,
        valor: parseFloat(data.valor),
        codigo: codigo
      };

      // Guarda en localStorage para impedir doble uso en otras secciones
      localStorage.setItem("codigoAplicado", JSON.stringify(descuentoAplicado));

      if (origen === "resumen") {
        const input = document.getElementById("codigoDescuentoInput");
        if (input) {
          input.value = `Aplicado: ${codigo}`;
          input.disabled = true;
        }
        const btn = document.getElementById("btnAplicarCodigo");
        if (btn) btn.style.display = "none";

        aplicarDescuentoVisual("seguidores");

      } else if (origen === "carrito") {
        const input = document.getElementById("inputCodigoCarrito");
        if (input) {
          input.value = `Aplicado: ${codigo}`;
          input.disabled = true;
        }
        const btn = document.querySelector(".btn-aplicar-descuento");
        if (btn) btn.disabled = true;

        mostrarCarrito(); // ← Recalcula el total con descuento
      }

    } else {
      mostrarToast(data.mensaje || "Código inválido", "error");
    }
  })
  .catch(() => {
    mostrarToast("Ocurrió un error al validar el código.", "error");
  });
}

// ----------- VERIFICAR SI YA SE HABÍA APLICADO UN CÓDIGO -----------

document.addEventListener("DOMContentLoaded", () => {
  const descuentoGuardado = localStorage.getItem("codigoAplicado");
  if (descuentoGuardado) {
    descuentoAplicado = JSON.parse(descuentoGuardado);

    // Mostrar visual si estamos en resumen
    const totalSpan = document.querySelector(`#seguidores-content .resumen .line strong + span`);
    if (totalSpan) aplicarDescuentoVisual("seguidores");

    // Desactivar inputs si ya está aplicado
    const inputResumen = document.getElementById("codigoDescuentoInput");
    if (inputResumen) {
      inputResumen.value = `Aplicado: ${descuentoAplicado.codigo}`;
      inputResumen.disabled = true;
      document.getElementById("btnAplicarCodigo")?.style.display = "none";
    }

    const inputCarrito = document.getElementById("inputCodigoCarrito");
    if (inputCarrito) {
      inputCarrito.value = `Aplicado: ${descuentoAplicado.codigo}`;
      inputCarrito.disabled = true;
      document.querySelector(".btn-aplicar-descuento")?.setAttribute("disabled", "true");
    }
  }
});

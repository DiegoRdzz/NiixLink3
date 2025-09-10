// Función para cambiar el texto del plan mensual o anual 
function togglePlanText(section) {
  const checkbox = document.getElementById(`togglePlan-${section}`);
  const planText = document.getElementById(`planText-${section}`);
  const resumenPlan = document.getElementById(`res-plan-${section}`);
  
  if (!checkbox || !planText || !resumenPlan) return;
  
  if (checkbox.checked) {
    planText.innerHTML = `Costo ${section === 'seguidores' ? 'Seguidor' : section === 'likes' ? 'Like' : 'Viewer'} - <strong>MXN$0.25 / año</strong>`;
    resumenPlan.innerText = 'Anual';
  } else {
    planText.innerHTML = `Costo ${section === 'seguidores' ? 'Seguidor' : section === 'likes' ? 'Like' : 'Viewer'} - <strong>MXN$0.47 / mes</strong>`;
    resumenPlan.innerText = 'Mensual';
  }
  calcularPrecio(section);
}

// Función para calcular el precio
function calcularPrecio(section) {
  const range = document.getElementById(`rango-${section}`);
  const planToggle = document.getElementById(`togglePlan-${section}`);
  const resumen = document.querySelector(`#${section} .resumen`);

  if (!range || !planToggle || !resumen) return;

  const cantidad = parseInt(range.value);
  const esAnual = planToggle.checked;

  const precioUnitario = esAnual ? 0.25 : 0.47;
  const subtotal = esAnual ? cantidad * precioUnitario * 12 : cantidad * precioUnitario;
  const iva = subtotal * 0.16;
  const total = subtotal + iva;

  const seguidoresMensuales = cantidad;
  const seguidoresTotales = esAnual ? cantidad * 12 : cantidad;

  // Mostrar valores
  const totalSpan = resumen.querySelector('.line strong + span');
  const subtotalSpan = resumen.querySelector('#resumenSubtotal');
  const ivaSpan = resumen.querySelector('#resumenIVA');

  if (subtotalSpan) subtotalSpan.textContent = `MXN$${subtotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;
  if (ivaSpan) ivaSpan.textContent = `MXN$${iva.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;
  if (totalSpan) {
    totalSpan.textContent = `MXN$${total.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;
    totalSpan.style.color = "#ff416c";
  }

  const resSeguidores = document.getElementById(`res-seguidores-${section}`);
  if (resSeguidores) resSeguidores.innerText = seguidoresMensuales.toLocaleString('es-MX');

  const totalElement = document.getElementById(`res-total-${section}`);
  if (totalElement) {
    totalElement.innerText = seguidoresTotales.toLocaleString('es-MX');
    if (totalElement.parentElement) {
      totalElement.parentElement.style.display = esAnual ? 'flex' : 'none';
    }
  }
}

// Función para actualizar el output del rango
function actualizarSalida(section) {
  const range = document.getElementById(`rango-${section}`);
  const output = document.getElementById(`output-${section}`);
  
  if (!range || !output) return;
  
  const val = parseInt(range.value);
  const porcentaje = ((val - 1000) / (100000 - 1000)) * 100;
  
  range.style.setProperty('--progress', `${porcentaje}%`);
  output.textContent = val.toLocaleString('es-MX');
  
  const resSeguidores = document.getElementById(`res-seguidores-${section}`);
  if (resSeguidores) resSeguidores.textContent = val.toLocaleString('es-MX');
  
  calcularPrecio(section);
}

// Función para cambiar el rango
function cambiarRango(cambio, section) {
  const range = document.getElementById(`rango-${section}`);
  if (!range) return;
  
  let nuevoValor = parseInt(range.value) + cambio;
  
  if (nuevoValor >= 1000 && nuevoValor <= 100000) {
    range.value = nuevoValor;
    actualizarSalida(section);
  }
}

// Función para validar enlace de Instagram
function validateInstagramLink(section) { 
  const input = document.getElementById(`instagramInput-${section}`);
  const feedback = document.getElementById(`instagramFeedback-${section}`);
  
  if (!input || !feedback) return false;
  
  const value = input.value.trim();
  const instagramRegex = /^https?:\/\/(www\.)?instagram\.com\/([A-Za-z0-9._]+)(\/)?(\?.*)?$/;

  if (value === "") {
    feedback.textContent = "Ejemplo: https://www.instagram.com/Tu_usuario?igsh=dGdnanFsY3pxYjVn&utm_source=qr";
    feedback.style.color = "#000000";
    return false;
  } else {
    const match = value.match(instagramRegex);
    if (match) {
      const username = match[2];
      const resumenUsuarioSpan = document.querySelector(`#${section} .resumen .line span:nth-child(2)`);
      if (resumenUsuarioSpan) {
        resumenUsuarioSpan.textContent = username;
      }
      feedback.textContent = "✅ Enlace válido de Instagram";
      feedback.style.color = "green";
      return true;
    } else {
      feedback.textContent = "❌ Enlace no válido. Asegúrate de que comience con https://www.instagram.com/";
      feedback.style.color = "red";
      return false;
    }
  }
}

// Función para manejar la compra
function handlePurchase(event, tipo) {
  event.preventDefault();

  const boton = event.currentTarget;
  if (!boton.classList.contains("btn-outline") && !boton.classList.contains("btn-primary")) return;

  if (!validateInstagramLink(tipo)) {
    mostrarToast("Por favor ingresa un enlace válido de Instagram antes de continuar.", "error");
    const warning = document.getElementById(`purchaseWarning-${tipo}`);
    if (warning) {
      warning.style.display = "block";
      setTimeout(() => { warning.style.display = "none"; }, 3000);
    }
    return;
  }

  const resumen = document.querySelector(`#${tipo} .resumen`);
  if (!resumen) return;

  const usuario = resumen.querySelector(".line span:nth-child(2)")?.textContent.trim();
  const cantidad = resumen.querySelector(`#res-seguidores-${tipo}`)?.textContent.trim();
  const subtotal = resumen.querySelector("#resumenSubtotal")?.textContent.trim();
  const plan = resumen.querySelector(`#res-plan-${tipo}`)?.textContent.trim();
  const link = document.getElementById(`instagramInput-${tipo}`)?.value.trim();
  const totalSeguidores = resumen.querySelector(`#res-total-${tipo}`)?.textContent.trim();

  const producto = {
    tipo,
    usuario,
    cantidad,
    total: subtotal,
    plan,
    link,
    totalSeguidores: plan.toLowerCase() === "anual" ? totalSeguidores : null
  };

  const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
  carrito.push(producto);
  localStorage.setItem('carrito', JSON.stringify(carrito));

  mostrarToast("Producto agregado al carrito", "success");
  actualizarNotificacionCarrito();

  // Si es compra rápida, redirigir a compra final
  if (boton.classList.contains("btn-primary")) {
    window.location.href = "compra_final.html";
  }
}
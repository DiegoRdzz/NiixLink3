// Scroll horizontal con rueda del mouse
const container = document.querySelector('.tabs2');
container.addEventListener('wheel', (evt) => {
  evt.preventDefault();
  container.scrollLeft += evt.deltaY;
});

// Función para cambiar el texto del plan
function togglePlanText(section) {
  const checkbox = document.getElementById(`togglePlan-${section}`);
  const planText = document.getElementById(`planText-${section}`);
  const resumenPlan = document.getElementById(`res-plan-${section}`);
  
  if (checkbox.checked) {
    planText.innerHTML = `Costo ${section === 'seguidores' ? 'Seguidor' : section === 'likes' ? 'Like' : 'Viewer'} - <strong>MXN$0.25 / año</strong>`;
    resumenPlan.innerText = 'Anual';
  } else {
    planText.innerHTML = `Costo ${section === 'seguidores' ? 'Seguidor' : section === 'likes' ? 'Like' : 'Viewer'} - <strong>MXN$0.47 / mes</strong>`;
    resumenPlan.innerText = 'Mensual';
  }
  calcularPrecio(section);
}

// Función para mostrar tabs
function showTab(event, tabId) {
  const card = event.target.closest('.card');
  const tabContent = card.querySelector('.tab-content');
  tabContent.querySelectorAll('.tab-section').forEach(s => s.classList.remove('active'));
  
  const tabs = card.querySelector('.tabs');
  tabs.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));

  document.getElementById(tabId).classList.add('active');
  event.target.classList.add('active');
}

// Función para mostrar instrucciones
function showInstruction(event, sectionId) {
  const instructionsCard = event.target.closest('.instructions');
  instructionsCard.querySelectorAll('.tab-section').forEach(s => s.classList.remove('active'));
  instructionsCard.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  
  document.getElementById(sectionId).classList.add('active');
  event.target.classList.add('active');
}

// Función para calcular el precio
function calcularPrecio(section) {
  const range = document.getElementById(`rango-${section}`);
  const planToggle = document.getElementById(`togglePlan-${section}`);
  const totalDisplay = document.querySelector(`#${section}-content .resumen .line strong + span`);

  const cantidad = parseInt(range.value);
  const esAnual = planToggle.checked;

  const precioUnitario = esAnual ? 0.25 : 0.47;
  const total = esAnual ? cantidad * precioUnitario * 12 : cantidad * precioUnitario;

  const seguidoresMensuales = cantidad;
  const seguidoresTotales = esAnual ? cantidad * 12 : cantidad;

  totalDisplay.innerHTML = `MXN$${total.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;
  document.getElementById(`res-seguidores-${section}`).innerText = seguidoresMensuales.toLocaleString('es-MX');
  
  const totalElement = document.getElementById(`res-total-${section}`);
  if (totalElement) {
    totalElement.innerText = seguidoresTotales.toLocaleString('es-MX');
    totalElement.parentElement.style.display = esAnual ? 'flex' : 'none';
  }
}


// Función para manejar la compra
function handlePurchase(event, section) {
  event.preventDefault();
  const isValid = validateInstagramLink(section);
  const warning = document.getElementById(`purchaseWarning-${section}`);

  if (!isValid) {
    warning.style.display = "block";
    setTimeout(() => { warning.style.display = "none"; }, 3000);
    return;
  }

  warning.style.display = "none";
}

// Función para mostrar el servicio seleccionado
function showService(service) {
  document.querySelectorAll('.main-content').forEach(content => {
    content.style.display = 'none';
  });
  document.getElementById(`${service}-content`).style.display = 'block';
  
  document.querySelectorAll('.service-tab').forEach(tab => {
    tab.classList.remove('active');
  });
  event.currentTarget.classList.add('active');
  
  // Inicializar componentes de esta sección
  actualizarSalida(service);
}

// Función para actualizar el output del rango
function actualizarSalida(section) {
  const range = document.getElementById(`rango-${section}`);
  const output = document.getElementById(`output-${section}`);
  const val = parseInt(range.value);
  const porcentaje = ((val - 1000) / (100000 - 1000)) * 100;
  
  range.style.setProperty('--progress', `${porcentaje}%`);
  output.textContent = val.toLocaleString('es-MX');
  
  document.getElementById(`res-seguidores-${section}`).textContent = val.toLocaleString('es-MX');
  calcularPrecio(section);
}

// Función para cambiar el rango
function cambiarRango(cambio, section) {
  const range = document.getElementById(`rango-${section}`);
  let nuevoValor = parseInt(range.value) + cambio;
  
  if (nuevoValor >= 1000 && nuevoValor <= 100000) {
    range.value = nuevoValor;
    actualizarSalida(section);
  }
}

// Inicialización de eventos
document.addEventListener('DOMContentLoaded', function() {
  // Inicializar todas las secciones
  ['seguidores', 'likes', 'lives'].forEach(section => {
    const range = document.getElementById(`rango-${section}`);
    if (range) {
      range.addEventListener('input', () => actualizarSalida(section));
      document.getElementById(`togglePlan-${section}`).addEventListener('change', () => {
        togglePlanText(section);
        calcularPrecio(section);
      });
      
      // Inicializar valores
      actualizarSalida(section);
    }
  });
});

/*
function mostrarToast(mensaje, tipo = "info") {
  const container = document.getElementById("toastContainer");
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

  setTimeout(() => {
    toast.remove();
  }, 3000);
}*/

function validateInstagramLink(section) { 
  const input = document.getElementById(`instagramInput-${section}`);
  const feedback = document.getElementById(`instagramFeedback-${section}`);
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
      const resumenUsuarioSpan = document.querySelector(`#${section}-content .resumen .line span:nth-child(2)`);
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

function handlePurchase(event, tipo) {
  event.preventDefault();

  // Solo continúa si se hizo clic en un botón con clase "btn-outline"
  const boton = event.currentTarget;
  if (!boton.classList.contains("btn-outline")) return;

  if (!validateInstagramLink(tipo)) {
    mostrarToast("Por favor ingresa un enlace válido de Instagram antes de continuar.", "error");
    return;
  }

  const resumen = document.querySelector(`.card.resumen:has(#res-plan-${tipo})`);
  if (!resumen) return;

  const usuario = resumen.querySelector(".line span:nth-child(2)")?.textContent.trim();
  const cantidad = resumen.querySelector(`#res-seguidores-${tipo}`)?.textContent.trim();
  const total = resumen.querySelector(`.line strong + span`)?.textContent.trim();
  const plan = resumen.querySelector(`#res-plan-${tipo}`)?.textContent.trim();
  const link = document.getElementById(`instagramInput-${tipo}`)?.value.trim();
  const totalSeguidores = resumen.querySelector(`#res-total-${tipo}`)?.textContent.trim();

  const producto = {
    tipo,
    usuario,
    cantidad,
    total,
    plan,
    link,
    totalSeguidores: plan.toLowerCase() === "anual" ? totalSeguidores : null
  };

  const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
  carrito.push(producto);
  localStorage.setItem('carrito', JSON.stringify(carrito));

  mostrarToast("Producto agregado al carrito", "success");
  actualizarNotificacionCarrito();
}








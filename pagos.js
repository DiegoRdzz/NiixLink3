document.getElementById("btnFinalizar")?.addEventListener("click", async () => {
  const stripe = Stripe("pk_test_51RbQaJ4J1f7scFe4ixWuUy0V3Dcn4wKbDtjXxPD0NUnN8Hca7k566TCu07uQLgXQDiDTuRZimIwWpww6uPrzVrVq00uphCpGLs");

  const carrito = JSON.parse(localStorage.getItem('carrito')) || [];

  if (carrito.length === 0) {
    mostrarToast("Agrega productos al carrito antes de continuar");
    return;
  }

  const items = carrito.map(item => {
    const totalConIva = parseFloat(item.total.replace(/[^\d.,-]/g, '').replace(',', '')) * 1.16;
    return {
      price_data: {
        currency: 'mxn',
        product_data: {
          name: item.plan,
          description: `Usuario: ${item.link || 'No definido'}`
        },
        unit_amount: Math.round(totalConIva * 100)
      },
      quantity: 1
    };
  });

  // ✅ Usamos el campo `link`, no `usuario`
  const links = carrito.map(item => {
    const raw = item.link?.trim() || 'no_definido';
    const esLink = raw.startsWith("http://") || raw.startsWith("https://");
    return esLink ? raw : `https://www.instagram.com/${raw}`;
  });

  try {
    const response = await fetch("../php/checkout.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items,
        links_insta: links
      })
    });

    const session = await response.json();
    if (session.id) {
      stripe.redirectToCheckout({ sessionId: session.id });
    } else {
      mostrarToast("No se pudo crear la sesión de pago.");
    }
  } catch (error) {
    console.error("Error:", error);
    mostrarToast("Error al procesar el pago.");
  }
});




// BOTÓN: Compra rápida desde resumen
document.getElementById("btnCompraRapida")?.addEventListener("click", async () => {
  const stripe = Stripe("pk_test_51RbQaJ4J1f7scFe4ixWuUy0V3Dcn4wKbDtjXxPD0NUnN8Hca7k566TCu07uQLgXQDiDTuRZimIwWpww6uPrzVrVq00uphCpGLs");

  const usuario = document.getElementById("instagramInput-seguidores")?.value.trim() || "Usuario";
  const plan = document.getElementById("res-plan-seguidores")?.textContent.trim() || "Plan";
  const totalTexto = document.querySelector(".resumen .line strong + span")?.textContent || "MXN$0";

  if (!usuario || usuario === "Usuario") {
    mostrarToast("Por favor ingresa el link del usuario antes de continuar", "error");
    return;
  }

  // Obtener precio original desde el resumen
  const totalNumerico = parseFloat(totalTexto.replace(/[^\d.]/g, ''));
  let totalConDescuento = totalNumerico;

  // Aplicar descuento si existe
  if (descuentoAplicado) {
    if (descuentoAplicado.tipo === "porcentaje") {
      totalConDescuento = totalNumerico * (1 - descuentoAplicado.valor / 100);
    } else if (descuentoAplicado.tipo === "monto") {
      totalConDescuento = Math.max(0, totalNumerico - descuentoAplicado.valor);
    }
  }

  // Agregar IVA y convertir a centavos
  const totalConIva = Math.round(totalConDescuento * 1.16 * 100);

  const items = [
    {
      price_data: {
        currency: 'mxn',
        product_data: {
          name: plan,
          description: `Usuario: ${usuario}`
        },
        unit_amount: totalConIva
      },
      quantity: 1
    }
  ];

  try {
    const response = await fetch("../php/checkout.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items,
        link_insta: usuario,
        codigo_descuento: descuentoAplicado?.codigo || null // Enviamos el código si existe
      })
    });

    const session = await response.json();
    if (session.id) {
      stripe.redirectToCheckout({ sessionId: session.id });
    } else {
      console.error("No se obtuvo ID de sesión");
      mostrarToast("No se pudo iniciar el pago. Intenta más tarde.", "error");
    }
  } catch (error) {
    console.error("Error en Stripe Checkout:", error);
    mostrarToast("Error al conectar con Stripe", "error");
  }
});


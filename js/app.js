// AgriMarket - interacciones de la interfaz (MVP, versión 3)
// Los datos se leen y se guardan con AgriDatos (js/datos.js); las pantallas que
// dependen de datos se arman en js/mvp.js antes de que corra este archivo.

var parametros = new URLSearchParams(window.location.search);
var raiz = document.documentElement;

// Con ?estatico se quitan las animaciones (sirve para capturas e importar a Figma)
if (parametros.has('estatico')) {
  raiz.classList.add('sin-animacion');
  document.querySelectorAll('img[loading="lazy"]').forEach(function (img) { img.loading = 'eager'; });
}

function formatoPesos(valor) {
  return '$' + valor.toLocaleString('es-CO');
}

function quitarTildes(texto) {
  return texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

// ---------------------------------------------------------------
// Avisos emergentes (toast)
// ---------------------------------------------------------------
var ICONO_CHECK = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

function mostrarAviso(texto) {
  var zona = document.getElementById('avisos');
  if (!zona) { return; }
  var aviso = document.createElement('div');
  aviso.className = 'toast';
  aviso.setAttribute('role', 'status');
  aviso.innerHTML = ICONO_CHECK + '<span></span>';
  aviso.querySelector('span').textContent = texto;
  zona.appendChild(aviso);
  setTimeout(function () {
    aviso.classList.add('saliendo');
    setTimeout(function () { aviso.remove(); }, 350);
  }, 3800);
}

// ---------------------------------------------------------------
// Ventanas de confirmación (modales)
// ---------------------------------------------------------------
var modalAbierto = null;
var alConfirmar = null;
var focoAnterior = null;

function abrirModal(id, accion) {
  var fondo = document.getElementById(id);
  if (!fondo) { return; }
  focoAnterior = document.activeElement;
  modalAbierto = fondo;
  alConfirmar = accion;
  fondo.hidden = false;
  document.body.classList.add('modal-abierto');
  var primero = fondo.querySelector('textarea, input, [data-confirmar]');
  if (primero) { setTimeout(function () { primero.focus(); }, 50); }
}

function cerrarModal() {
  if (!modalAbierto) { return; }
  modalAbierto.hidden = true;
  document.body.classList.remove('modal-abierto');
  modalAbierto = null;
  alConfirmar = null;
  if (focoAnterior) { focoAnterior.focus(); }
}

document.querySelectorAll('.modal-fondo').forEach(function (fondo) {
  fondo.addEventListener('click', function (e) { if (e.target === fondo) { cerrarModal(); } });
  fondo.querySelectorAll('[data-cerrar]').forEach(function (b) { b.addEventListener('click', cerrarModal); });
  fondo.querySelector('[data-confirmar]').addEventListener('click', function () {
    // Si la acción devuelve false, la ventana sigue abierta (por ejemplo, falta un dato)
    if (alConfirmar && alConfirmar() === false) { return; }
    cerrarModal();
  });
});
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { cerrarModal(); } });

// ---------------------------------------------------------------
// 1. Menú en celular y sombra del encabezado al hacer scroll
// ---------------------------------------------------------------
document.querySelectorAll('[data-menu]').forEach(function (boton) {
  boton.addEventListener('click', function () {
    var menu = document.getElementById(boton.getAttribute('data-menu'));
    var abierto = menu.classList.toggle('abierto');
    boton.setAttribute('aria-expanded', abierto ? 'true' : 'false');
  });
});

var encabezado = document.querySelector('.encabezado');
window.addEventListener('scroll', function () {
  if (encabezado) { encabezado.classList.toggle('con-sombra', window.scrollY > 8); }
}, { passive: true });

// ---------------------------------------------------------------
// 2. Animaciones: aparición al hacer scroll, fotos y contadores
// ---------------------------------------------------------------
var contenedoresEscalonados = '.grid-productos, .grid-productores, .lista, .resumen, .pasos, .categorias-grid, .opciones-rol';
document.querySelectorAll(contenedoresEscalonados).forEach(function (grupo) {
  Array.prototype.forEach.call(grupo.children, function (hijo, i) {
    hijo.classList.add('revelar');
    hijo.style.setProperty('--retraso', Math.min(i, 8) * 0.07 + 's');
  });
});
document.querySelectorAll('.seccion-titulo, .panel-grid > .tarjeta, .barras, .tabla-envoltura').forEach(function (el) {
  el.classList.add('revelar');
});

function contar(el) {
  var final = parseInt(el.getAttribute('data-contar'), 10);
  if (isNaN(final) || raiz.classList.contains('sin-animacion')) { return; }
  var inicio = null;
  function paso(t) {
    if (el.dataset.detener) { return; }
    if (!inicio) { inicio = t; }
    var avance = Math.min((t - inicio) / 900, 1);
    el.textContent = Math.round(final * (1 - Math.pow(1 - avance, 3)));
    if (avance < 1) { requestAnimationFrame(paso); }
  }
  requestAnimationFrame(paso);
}

if ('IntersectionObserver' in window && !raiz.classList.contains('sin-animacion')) {
  var observador = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (entrada) {
      if (!entrada.isIntersecting) { return; }
      entrada.target.classList.add('visible');
      entrada.target.querySelectorAll('[data-contar]').forEach(contar);
      if (entrada.target.hasAttribute('data-contar')) { contar(entrada.target); }
      observador.unobserve(entrada.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.revelar, .portada-datos').forEach(function (el) { observador.observe(el); });
} else {
  document.querySelectorAll('.revelar').forEach(function (el) { el.classList.add('visible'); });
}

// Las fotos aparecen suavemente cuando terminan de cargar
document.querySelectorAll('img.foto').forEach(function (img) {
  function listo() { img.classList.add('cargada'); }
  if (img.complete && img.naturalWidth) { listo(); } else { img.addEventListener('load', listo); img.addEventListener('error', listo); }
});

// ---------------------------------------------------------------
// 3. Selector de cantidad (+ y -) con total aproximado
// ---------------------------------------------------------------
document.querySelectorAll('.cantidad').forEach(function (caja) {
  var campo = caja.querySelector('input');
  var precio = parseInt(caja.getAttribute('data-precio'), 10) || 0;
  var total = document.getElementById(caja.getAttribute('data-total'));
  var texto = document.getElementById(caja.getAttribute('data-texto'));

  function actualizar(valor) {
    var minimo = parseInt(campo.getAttribute('min'), 10) || 0;
    var maximo = parseInt(campo.getAttribute('max'), 10) || 999;
    valor = Math.min(Math.max(valor, minimo), maximo);
    campo.value = valor;
    if (total && precio) { total.textContent = formatoPesos(valor * precio); }
    if (texto) {
      var unidad = valor === 1 ? caja.getAttribute('data-unidad') : caja.getAttribute('data-plural');
      texto.textContent = valor + ' ' + unidad;
    }
  }

  caja.querySelectorAll('button').forEach(function (boton) {
    boton.addEventListener('click', function () {
      var valor = parseInt(campo.value, 10) || 0;
      actualizar(boton.getAttribute('data-paso') === 'mas' ? valor + 1 : valor - 1);
    });
  });
  campo.addEventListener('change', function () { actualizar(parseInt(campo.value, 10) || 0); });
});

// ---------------------------------------------------------------
// 4. Mostrar u ocultar la contraseña
// ---------------------------------------------------------------
document.querySelectorAll('[data-ver-clave]').forEach(function (boton) {
  boton.addEventListener('click', function () {
    var campo = document.getElementById(boton.getAttribute('data-ver-clave'));
    var oculto = campo.type === 'password';
    campo.type = oculto ? 'text' : 'password';
    boton.textContent = oculto ? 'Ocultar' : 'Mostrar';
  });
});

// ---------------------------------------------------------------
// 5. Botones que muestran "cargando" antes de pasar a la siguiente pantalla
// ---------------------------------------------------------------
function botonCargando(boton, texto) {
  boton.disabled = true;
  boton.innerHTML = '<span class="girador" aria-hidden="true"></span> ' + texto + '…';
}

document.querySelectorAll('form[data-cargando]').forEach(function (form) {
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    botonCargando(form.querySelector('button[type="submit"]'), form.getAttribute('data-cargando'));
    setTimeout(function () { window.location.href = form.getAttribute('action'); }, 700);
  });
});

// ---------------------------------------------------------------
// 6. Ingreso simulado: cada rol llega a su pantalla de inicio
// ---------------------------------------------------------------
var nombresProducto = {
  fresa: 'Fresa', mora: 'Mora de Castilla', papa: 'Papa pastusa', arveja: 'Arveja verde',
  huevos: 'Huevos campesinos', cilantro: 'Cilantro', zanahoria: 'Zanahoria',
  lechuga: 'Lechuga crespa', cuajada: 'Cuajada campesina'
};
var formIngreso = document.getElementById('form-ingreso');
if (formIngreso) {
  var productoPendiente = parametros.get('p');
  var productoElegido = productoPendiente ? AgriDatos.producto(productoPendiente) : null;
  if (productoElegido) {
    document.getElementById('aviso-producto').hidden = false;
    document.getElementById('nombre-producto').textContent = productoElegido.nombre;
  }
  formIngreso.addEventListener('submit', function (evento) {
    evento.preventDefault();
    var correo = document.getElementById('correo').value.trim().toLowerCase();
    var clave = document.getElementById('clave').value;
    if (!correo || !clave) {
      document.getElementById('error-ingreso').hidden = false;
      return;
    }
    // Cuentas de demostración: admin, productora (Rosa) y compradora (Laura)
    var destino = 'catalogo-sesion.html';
    if (correo.indexOf('admin') !== -1) {
      AgriDatos.ingresar('admin');
      destino = 'admin.html';
    } else if (correo.indexOf('rosa') !== -1 || correo.indexOf('productor') !== -1) {
      AgriDatos.ingresar('rosa');
      destino = 'panel-productor.html';
    } else {
      AgriDatos.ingresar('laura');
      if (productoElegido) { destino = 'solicitud.html?id=' + encodeURIComponent(productoElegido.id); }
    }
    botonCargando(formIngreso.querySelector('button[type="submit"]'), 'Ingresando');
    setTimeout(function () { window.location.href = destino; }, 600);
  });
}

// ---------------------------------------------------------------
// 7. Catálogo: categoría, municipio, búsqueda y orden
// ---------------------------------------------------------------
var catalogo = document.getElementById('catalogo');
if (catalogo) {
  var tarjetas = Array.prototype.slice.call(catalogo.querySelectorAll('.producto'));
  var ordenOriginal = tarjetas.slice();
  var buscador = document.getElementById('buscar-producto');
  var municipio = document.getElementById('municipio');
  var orden = document.getElementById('orden');
  var chips = document.querySelectorAll('[data-categoria]');
  var conteo = document.getElementById('conteo');
  var sinResultados = document.getElementById('sin-resultados');
  var categoria = 'Todas';

  function marcarCategoria(nombre) {
    categoria = nombre;
    chips.forEach(function (chip) {
      chip.classList.toggle('activo', chip.getAttribute('data-categoria') === nombre);
    });
  }

  function ordenar() {
    var lista = ordenOriginal.slice();
    if (orden.value === 'menor') { lista.sort(function (a, b) { return a.dataset.precio - b.dataset.precio; }); }
    if (orden.value === 'mayor') { lista.sort(function (a, b) { return b.dataset.precio - a.dataset.precio; }); }
    lista.forEach(function (t) { catalogo.appendChild(t); });
  }

  function filtrar() {
    var texto = quitarTildes(buscador.value.trim());
    var visibles = 0;
    tarjetas.forEach(function (tarjeta) {
      var coincide =
        (categoria === 'Todas' || tarjeta.getAttribute('data-cat') === categoria) &&
        (!municipio.value || tarjeta.getAttribute('data-mun') === municipio.value) &&
        (!texto || quitarTildes(tarjeta.getAttribute('data-nombre')).indexOf(texto) !== -1);
      tarjeta.hidden = !coincide;
      tarjeta.classList.remove('reaparece');
      if (coincide) {
        visibles++;
        void tarjeta.offsetWidth; // reinicia la animación
        tarjeta.classList.add('reaparece', 'visible');
      }
    });
    conteo.textContent = visibles + (visibles === 1 ? ' producto' : ' productos');
    sinResultados.hidden = visibles > 0;
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function (evento) {
      evento.preventDefault();
      marcarCategoria(chip.getAttribute('data-categoria'));
      filtrar();
    });
  });
  buscador.addEventListener('input', filtrar);
  municipio.addEventListener('change', filtrar);
  orden.addEventListener('change', function () { ordenar(); filtrar(); });
  document.getElementById('form-filtros').addEventListener('submit', function (e) { e.preventDefault(); });
  document.getElementById('quitar-filtros').addEventListener('click', function () {
    buscador.value = '';
    municipio.value = '';
    marcarCategoria('Todas');
    filtrar();
  });

  if (parametros.get('q')) { buscador.value = parametros.get('q'); }
  if (parametros.get('cat')) { marcarCategoria(parametros.get('cat')); }
  if (parametros.get('q') || parametros.get('cat')) { filtrar(); }
}

// ---------------------------------------------------------------
// 8. Detalle de producto: barra fija con el botón en celular
// ---------------------------------------------------------------
var barraAccion = document.getElementById('barra-accion');
var cajaSolicitud = document.getElementById('caja-solicitud');
if (barraAccion && cajaSolicitud && 'IntersectionObserver' in window) {
  new IntersectionObserver(function (entradas) {
    var fuera = !entradas[0].isIntersecting && entradas[0].boundingClientRect.top < 0;
    barraAccion.classList.toggle('visible', fuera);
  }).observe(cajaSolicitud);
}

// ---------------------------------------------------------------
// 9. Vista previa del mensaje de WhatsApp
// ---------------------------------------------------------------
document.addEventListener('click', function (e) {
  var boton = e.target.closest('[data-whatsapp]');
  if (!boton) { return; }
  document.getElementById('texto-whatsapp').textContent = boton.getAttribute('data-whatsapp');
  abrirModal('modal-whatsapp', function () {
    window.open('https://wa.me/?text=' + encodeURIComponent(boton.getAttribute('data-whatsapp')), '_blank', 'noopener');
  });
});

// ---------------------------------------------------------------
// 10. Productor: aceptar o rechazar solicitudes
// ---------------------------------------------------------------
function cambiarEstado(item, clase, texto) {
  var estado = item.querySelector('.estado');
  estado.className = 'estado ' + clase;
  estado.textContent = texto;
  item.querySelectorAll('[data-aceptar], [data-rechazar], [data-cancelar]').forEach(function (b) { b.remove(); });
}

document.querySelectorAll('[data-aceptar]').forEach(function (boton) {
  boton.addEventListener('click', function () {
    var datos = boton.closest('[data-solicitud]');
    var item = boton.closest('.item');
    cambiarEstado(item, 'aceptada', 'Aceptada');
    var contacto = item.querySelector('.contacto-revelado');
    if (contacto) { contacto.hidden = false; }
    mostrarAviso('Aceptaste la solicitud de ' + datos.dataset.comprador + '. Se descontaron ' +
      datos.dataset.cantidad + ' de ' + datos.dataset.producto + '; te quedan ' + datos.dataset.quedan + '.');
  });
});

var motivoRechazo = document.getElementById('motivo-rechazo');
document.querySelectorAll('[data-razon]').forEach(function (chip) {
  chip.addEventListener('click', function () {
    motivoRechazo.value = chip.getAttribute('data-razon');
    document.querySelectorAll('[data-razon]').forEach(function (c) { c.classList.toggle('activo', c === chip); });
  });
});

document.querySelectorAll('[data-rechazar]').forEach(function (boton) {
  boton.addEventListener('click', function () {
    var datos = boton.closest('[data-solicitud]');
    var item = boton.closest('.item');
    motivoRechazo.value = '';
    document.querySelectorAll('[data-razon]').forEach(function (c) { c.classList.remove('activo'); });
    abrirModal('modal-rechazar', function () {
      cambiarEstado(item, 'rechazada', 'Rechazada');
      var nota = document.createElement('p');
      nota.className = 'mensaje-cliente ancho-completo';
      nota.textContent = motivoRechazo.value ? '“' + motivoRechazo.value + '”' : 'Rechazaste esta solicitud sin dejar mensaje.';
      item.appendChild(nota);
      mostrarAviso('Le avisamos a ' + datos.dataset.comprador + ' que no puedes atender esta solicitud.');
    });
  });
});

// ---------------------------------------------------------------
// 11. Comprador: cancelar una solicitud pendiente (con confirmación)
// ---------------------------------------------------------------
document.querySelectorAll('[data-cancelar]').forEach(function (boton) {
  boton.addEventListener('click', function () {
    var item = boton.closest('.item');
    abrirModal('modal-cancelar', function () {
      cambiarEstado(item, 'cancelada', 'Cancelada');
      var nota = item.querySelector('[data-nota]');
      if (nota) { nota.textContent = 'Cancelaste esta solicitud. La productora ya no la verá como pendiente.'; }
      mostrarAviso('Cancelaste la solicitud de fresa.');
    });
  });
});

// ---------------------------------------------------------------
// 12. Productor: activar, desactivar y actualizar cantidad
// ---------------------------------------------------------------
function textoCantidad(fila, n) {
  return n + ' ' + (n === 1 ? fila.dataset.unidad : fila.dataset.plural);
}

document.querySelectorAll('[data-alternar]').forEach(function (boton) {
  boton.addEventListener('click', function () {
    var fila = boton.closest('tr');
    var estado = fila.querySelector('.estado');
    var etiqueta = boton.querySelector('span');
    var activo = estado.classList.contains('activo');
    estado.className = 'estado ' + (activo ? 'inactivo' : 'activo');
    estado.textContent = activo ? 'Inactivo' : 'Activo';
    etiqueta.textContent = activo ? 'Activar' : 'Desactivar';
    mostrarAviso(activo ? fila.dataset.nombre + ' ya no aparece en el catálogo.' : fila.dataset.nombre + ' volvió a aparecer en el catálogo.');
  });
});

document.querySelectorAll('[data-actualizar-cantidad]').forEach(function (boton) {
  boton.addEventListener('click', function () {
    var fila = boton.closest('tr');
    var disponible = fila.querySelector('.disponible');
    var campo = document.getElementById('nueva-cantidad');
    campo.value = disponible.dataset.valor;
    document.getElementById('cantidad-producto').textContent = '¿Cuántas ' + fila.dataset.plural + ' de ' + fila.dataset.nombre.toLowerCase() + ' tienes disponibles ahora?';
    abrirModal('modal-cantidad', function () {
      var n = Math.max(parseInt(campo.value, 10) || 0, 0);
      disponible.dataset.valor = n;
      disponible.textContent = textoCantidad(fila, n);
      var estado = fila.querySelector('.estado');
      if (n === 0) {
        estado.className = 'estado agotado'; estado.textContent = 'Agotado';
      } else if (estado.classList.contains('agotado')) {
        estado.className = 'estado activo'; estado.textContent = 'Activo';
      }
      mostrarAviso('Guardamos la cantidad: ' + textoCantidad(fila, n) + ' de ' + fila.dataset.nombre.toLowerCase() + '.');
    });
  });
});

// ---------------------------------------------------------------
// 13. Administrador: aprobar o rechazar registros y desactivar publicaciones
// ---------------------------------------------------------------
function restarPendiente(sumarAprobado) {
  var pend = document.getElementById('pendientes');
  document.querySelectorAll('#pendientes, #aprobados').forEach(function (n) {
    if (!n.dataset.detener) { n.dataset.detener = '1'; n.textContent = n.getAttribute('data-contar'); }
  });
  if (pend) { pend.textContent = Math.max(parseInt(pend.textContent, 10) - 1, 0); }
  var apr = document.getElementById('aprobados');
  if (apr && sumarAprobado) { apr.textContent = parseInt(apr.textContent, 10) + 1; }
}

function quitarFila(fila) {
  fila.classList.add('fila-saliendo');
  setTimeout(function () { fila.remove(); }, 400);
}

document.querySelectorAll('[data-aprobar]').forEach(function (boton) {
  boton.addEventListener('click', function () {
    var fila = boton.closest('tr');
    boton.closest('td').innerHTML = '<span class="estado aprobado">Aprobado</span>';
    restarPendiente(true);
    mostrarAviso('Aprobaste a ' + fila.dataset.nombre + '. Le enviamos un correo para que publique.');
    setTimeout(function () { quitarFila(fila); }, 1400);
  });
});

document.querySelectorAll('[data-rechazar-registro]').forEach(function (boton) {
  boton.addEventListener('click', function () {
    var fila = boton.closest('tr');
    var campo = document.getElementById('campo-motivo');
    var motivo = document.getElementById('motivo');
    motivo.value = '';
    campo.classList.remove('con-error');
    campo.querySelector('.mensaje-error').hidden = true;
    document.getElementById('nombre-rechazo').textContent = fila.dataset.nombre;
    abrirModal('modal-rechazo-registro', function () {
      if (!motivo.value.trim()) {
        campo.classList.add('con-error');
        campo.querySelector('.mensaje-error').hidden = false;
        motivo.focus();
        return false;
      }
      restarPendiente(false);
      mostrarAviso('Rechazaste el registro de ' + fila.dataset.nombre + '. Le enviamos el motivo por correo.');
      quitarFila(fila);
    });
  });
});

document.querySelectorAll('[data-desactivar-pub]').forEach(function (boton) {
  boton.addEventListener('click', function () {
    var item = boton.closest('.item');
    item.style.opacity = '0.55';
    boton.outerHTML = '<span class="estado desactivado-admin">Desactivada</span>';
    mostrarAviso('La publicación ya no aparece en el catálogo y el productor fue notificado.');
  });
});

// ---------------------------------------------------------------
// 14. Publicar producto: vista previa en vivo, foto y validación
// ---------------------------------------------------------------
var formPublicar = document.getElementById('form-publicar');
if (formPublicar) {
  var ilustraciones = {
    'Frutas': ['fresa', '#FDE6E3'], 'Verduras y hortalizas': ['lechuga', '#E8F3E0'],
    'Tubérculos': ['papa', '#F5EBDD'], 'Granos': ['arveja', '#EAF4E2'],
    'Lácteos': ['cuajada', '#FFF7E3'], 'Huevos': ['huevos', '#FBF2E2'],
    'Hierbas aromáticas': ['cilantro', '#E6F2E1']
  };
  var plurales = { kilo: 'kilos', libra: 'libras', unidad: 'unidades', docena: 'docenas', atado: 'atados', bulto: 'bultos' };
  var campoNombre = document.getElementById('nom');
  var campoCategoria = document.getElementById('cat');
  var campoDesc = document.getElementById('desc');
  var campoPrecio = document.getElementById('pre');
  var campoUnidad = document.getElementById('uni');
  var campoCantidad = document.getElementById('disp');
  var campoFoto = document.getElementById('archivo-foto');
  var imagenPrevia = document.getElementById('prev-img');
  var fondoPrevio = document.getElementById('prev-fondo');
  var fotoSubida = null;

  function soloNumero(texto) {
    return parseInt(String(texto).replace(/[^0-9]/g, ''), 10) || 0;
  }

  function vistaPrevia() {
    var unidad = campoUnidad.value.toLowerCase();
    var cantidad = soloNumero(campoCantidad.value);
    document.getElementById('prev-nombre').textContent = campoNombre.value || 'Nombre del producto';
    document.getElementById('prev-precio').textContent = formatoPesos(soloNumero(campoPrecio.value));
    document.getElementById('prev-unidad').textContent = unidad;
    document.getElementById('prev-disp').textContent = cantidad + ' ' + (cantidad === 1 ? unidad : plurales[unidad]);
    document.getElementById('contador-desc').textContent = campoDesc.value.length;
    if (fotoSubida) {
      imagenPrevia.src = fotoSubida;
      imagenPrevia.className = 'foto cargada';
    } else if (ilustraciones[campoCategoria.value]) {
      imagenPrevia.src = 'img/' + ilustraciones[campoCategoria.value][0] + '.svg';
      fondoPrevio.style.setProperty('--fondo', ilustraciones[campoCategoria.value][1]);
    }
  }

  function marcarError(idCampo, hayError) {
    var campo = document.getElementById(idCampo);
    campo.classList.toggle('con-error', hayError);
    campo.querySelector('.mensaje-error').hidden = !hayError;
  }

  [campoNombre, campoCategoria, campoDesc, campoPrecio, campoUnidad, campoCantidad].forEach(function (c) {
    c.addEventListener('input', vistaPrevia);
    c.addEventListener('change', vistaPrevia);
  });

  campoFoto.addEventListener('change', function () {
    var archivo = campoFoto.files[0];
    var error = document.getElementById('error-foto');
    if (!archivo) { return; }
    if (['image/jpeg', 'image/png'].indexOf(archivo.type) === -1) {
      error.hidden = false;
      return;
    }
    error.hidden = true;
    var lector = new FileReader();
    lector.onload = function () {
      fotoSubida = lector.result;
      var elegida = document.getElementById('foto-elegida');
      elegida.src = fotoSubida;
      elegida.hidden = false;
      document.getElementById('texto-foto').hidden = true;
      document.getElementById('zona-foto').classList.add('con-foto');
      document.getElementById('boton-foto').textContent = 'Cambiar foto';
      vistaPrevia();
      mostrarAviso('Foto lista. Antes de publicarla la reducimos para que cargue rápido.');
    };
    lector.readAsDataURL(archivo);
  });

  // La foto se reduce a 480 px antes de guardarla para que no ocupe mucho espacio
  function reducirFoto(dataUrl, listo) {
    if (!dataUrl) { listo(null); return; }
    var img = new Image();
    img.onload = function () {
      var escala = Math.min(1, 480 / Math.max(img.width, img.height));
      var lienzo = document.createElement('canvas');
      lienzo.width = Math.round(img.width * escala);
      lienzo.height = Math.round(img.height * escala);
      lienzo.getContext('2d').drawImage(img, 0, 0, lienzo.width, lienzo.height);
      listo(lienzo.toDataURL('image/jpeg', 0.75));
    };
    img.onerror = function () { listo(null); };
    img.src = dataUrl;
  }

  formPublicar.addEventListener('submit', function (evento) {
    evento.preventDefault();
    var errorNombre = campoNombre.value.trim() === '';
    var errorPrecio = !/^[0-9.\s$]+$/.test(campoPrecio.value) || soloNumero(campoPrecio.value) <= 0;
    var errorCantidad = soloNumero(campoCantidad.value) <= 0;
    marcarError('campo-nom', errorNombre);
    marcarError('campo-pre', errorPrecio);
    marcarError('campo-disp', errorCantidad);
    if (errorNombre || errorPrecio || errorCantidad) {
      var primerError = formPublicar.querySelector('.con-error input');
      if (primerError) { primerError.focus(); }
      return;
    }
    botonCargando(formPublicar.querySelector('button[type="submit"]'), 'Publicando');
    var sesion = AgriDatos.sesion();
    var categoriaElegida = campoCategoria.value || 'Frutas';
    reducirFoto(fotoSubida, function (foto) {
      AgriDatos.crearProducto({
        productor: sesion && sesion.rol === 'productor' ? sesion.id : 'rosa',
        nombre: campoNombre.value.trim(), cat: categoriaElegida, desc: campoDesc.value.trim(),
        precio: soloNumero(campoPrecio.value), unidad: campoUnidad.value.toLowerCase(),
        cantidad: soloNumero(campoCantidad.value),
        foto: foto || 'img/' + (ilustraciones[categoriaElegida] || ['brote'])[0] + '.svg'
      });
      setTimeout(function () {
        window.location.href = 'mis-productos.html?publicado=' + encodeURIComponent(campoNombre.value.trim());
      }, 500);
    });
  });
  vistaPrevia();
}

// Aviso de producto recién publicado
var avisoPublicado = document.getElementById('aviso-publicado');
if (avisoPublicado && parametros.get('publicado')) {
  document.getElementById('nombre-publicado').textContent = parametros.get('publicado');
  avisoPublicado.hidden = false;
}

// ---------------------------------------------------------------
// 15. Mi perfil: elegir cultivos y guardar
// ---------------------------------------------------------------
document.querySelectorAll('[data-alternar-chip]').forEach(function (chip) {
  chip.addEventListener('click', function () {
    var activo = chip.classList.toggle('activo');
    chip.setAttribute('aria-pressed', activo ? 'true' : 'false');
  });
});

var formPerfil = document.getElementById('form-perfil');
if (formPerfil) {
  formPerfil.addEventListener('submit', function (e) {
    e.preventDefault();
    mostrarAviso('Guardamos los cambios de tu perfil. Los compradores ya ven la información nueva.');
  });
}

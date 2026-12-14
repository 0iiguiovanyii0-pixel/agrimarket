// AgriMarket MVP - pantallas que leen y guardan datos reales (AgriDatos)
// Se carga antes de app.js para que los filtros, contadores y ventanas del
// prototipo funcionen sobre el contenido que se genera aquí.

(function () {
  var q = new URLSearchParams(window.location.search);
  var $ = function (id) { return document.getElementById(id); };

  if (q.has('reiniciar')) { AgriDatos.reiniciar(); }

  function pesos(n) { return '$' + Math.round(n).toLocaleString('es-CO'); }
  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fecha(iso) {
    var meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    var p = String(iso).slice(0, 10).split('-');
    return parseInt(p[2], 10) + ' de ' + meses[parseInt(p[1], 10) - 1];
  }
  function cant(p, n) { return n + ' ' + AgriDatos.plural(p.unidad, n); }

  var IC = {
    pin: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    ok: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg>',
    camion: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/></svg>',
    wa: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/></svg>',
    info: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>'
  };

  // Tarjeta de producto (misma estructura del prototipo, así los filtros de app.js la reconocen)
  function tarjeta(p) {
    var prod = AgriDatos.usuario(p.productor) || {};
    return '<a class="producto" href="producto.html?id=' + encodeURIComponent(p.id) + '" data-nombre="' + esc(p.nombre) +
      '" data-cat="' + esc(p.cat) + '" data-mun="' + esc(prod.mun) + '" data-precio="' + p.precio + '">' +
      '<div class="producto-img cargando-foto"><img class="foto" src="' + esc(p.foto) + '" alt="' + esc(p.nombre) + '" loading="lazy">' +
      '<span class="etiqueta-foto">' + IC.pin + ' ' + esc(prod.mun) + '</span></div>' +
      '<div class="producto-cuerpo"><h3>' + esc(p.nombre) + '</h3>' +
      '<div class="precio">' + pesos(p.precio) + ' <small>/ ' + esc(p.unidad) + '</small></div>' +
      '<div class="meta"><span class="verificado">' + IC.ok + '</span> ' + esc(prod.nombre) + '</div>' +
      '<div class="meta">' + cant(p, p.cantidad) + ' disponibles</div></div></a>';
  }

  // ---------------------------------------------------------------
  // Encabezado: si hay sesión, el botón "Ingresar" pasa a "Salir"
  // ---------------------------------------------------------------
  var usuario = AgriDatos.sesion();
  document.querySelectorAll('a[href="index.html"]').forEach(function (a) {
    if (/Salir/.test(a.textContent)) {
      a.addEventListener('click', function () { AgriDatos.salir(); });
    }
  });

  // En las páginas públicas, si ya hay sesión, el encabezado lleva a la cuenta en vez de pedir ingreso
  if (usuario) {
    var inicio = usuario.rol === 'productor' ? 'panel-productor.html' : (usuario.rol === 'admin' ? 'admin.html' : 'mis-solicitudes.html');
    document.querySelectorAll('header a[href="login.html"]').forEach(function (a) {
      a.textContent = usuario.rol === 'comprador' ? 'Mis solicitudes' : 'Mi panel';
      a.href = inicio;
    });
    document.querySelectorAll('header a[href="registro.html"]').forEach(function (a) {
      a.textContent = 'Hola, ' + usuario.nombre.split(' ')[0];
      a.href = inicio;
    });
  }

  // Enlace para dejar los datos como al principio (útil para pruebas y para la docente)
  var pie = document.querySelector('.pie .contenedor');
  if (pie) {
    var r = document.createElement('p');
    r.className = 'texto-suave centrado mt-4 mb-0';
    r.style.fontSize = '13px';
    r.innerHTML = 'MVP de demostración: los datos se guardan en este navegador. <a href="?reiniciar" id="reiniciar-datos">Restablecer datos de prueba</a>';
    pie.appendChild(r);
  }

  // ---------------------------------------------------------------
  // HU-08 Catálogo: se arma con los productos activos y con existencias
  // ---------------------------------------------------------------
  var catalogo = $('catalogo');
  if (catalogo) {
    var lista = AgriDatos.visibles();
    catalogo.innerHTML = lista.map(tarjeta).join('');
    if ($('conteo')) { $('conteo').textContent = lista.length + (lista.length === 1 ? ' producto' : ' productos'); }
  }
  // Productos destacados de la portada y de los perfiles de productor
  document.querySelectorAll('[data-mvp-destacados]').forEach(function (cont) {
    var filtro = cont.getAttribute('data-mvp-destacados');
    var lista = AgriDatos.visibles().filter(function (p) { return !filtro || p.productor === filtro; });
    cont.innerHTML = lista.slice(0, filtro ? 12 : 4).map(tarjeta).join('');
  });

  // ---------------------------------------------------------------
  // HU-09 Detalle de producto
  // ---------------------------------------------------------------
  var vistaProducto = $('vista-producto');
  if (vistaProducto) {
    var p = AgriDatos.producto(q.get('id'));
    if (!p) {
      vistaProducto.innerHTML = '<div class="tarjeta centrado"><h1>No encontramos ese producto</h1><p class="texto-suave">Puede que el productor lo haya retirado.</p><a class="btn btn-primario" href="catalogo.html">Ver productos</a></div>';
    } else {
      var prod = AgriDatos.usuario(p.productor);
      var disponible = p.activo && p.cantidad > 0;
      var destino = usuario && usuario.rol === 'comprador' ? 'solicitud.html?id=' + encodeURIComponent(p.id) : 'login.html?p=' + encodeURIComponent(p.id);
      var otros = AgriDatos.visibles().filter(function (x) { return x.productor === p.productor && x.id !== p.id; });
      document.title = p.nombre + ' | AgriMarket';
      vistaProducto.innerHTML =
        '<nav class="migas" aria-label="Ruta"><a href="index.html">Inicio</a> / <a href="catalogo.html">Productos</a> / <a href="catalogo.html?cat=' + encodeURIComponent(p.cat) + '">' + esc(p.cat) + '</a> / <span>' + esc(p.nombre) + '</span></nav>' +
        '<div class="detalle"><div class="detalle-imagen cargando-foto animar"><img class="foto" src="' + esc(p.foto) + '" alt="' + esc(p.nombre) + ' de ' + esc(prod.nombre) + '"><span class="etiqueta-foto">' + IC.pin + ' ' + esc(prod.mun) + '</span></div>' +
        '<div class="animar" style="--retraso:.1s">' +
        (disponible ? '<span class="estado activo">Disponible</span>' : '<span class="estado agotado">Agotado</span>') +
        '<h1 class="mt-2">' + esc(p.nombre) + '</h1><div class="precio">' + pesos(p.precio) + ' <small>/ ' + esc(p.unidad) + '</small></div>' +
        '<p class="meta mt-2">' + cant(p, p.cantidad) + ' disponibles</p>' +
        (p.desc ? '<p>' + esc(p.desc) + '</p>' : '') +
        '<dl class="ficha"><dt>Origen</dt><dd>' + esc(p.origen) + '</dd><dt>Categoría</dt><dd>' + esc(p.cat) + '</dd><dt>Se vende por</dt><dd>' + esc(p.unidad.charAt(0).toUpperCase() + p.unidad.slice(1)) + '</dd><dt>Cosecha</dt><dd>' + esc(p.cosecha) + '</dd></dl>' +
        '<div class="tarjeta caja-solicitud" id="caja-solicitud">' +
        '<h3>Cómo puedes recibirlo</h3><ul class="entregas">' + p.entregas.map(function (e) {
          return '<li>' + IC.camion + '<div><strong>' + esc(e.titulo) + '</strong><span>' + esc(e.detalle) + '</span></div></li>';
        }).join('') + '</ul>' +
        '<div class="aviso aviso-info mt-4 mb-4">' + IC.info + '<p>El pago y los detalles de la entrega se acuerdan con el productor por WhatsApp cuando acepte tu solicitud.</p></div>' +
        (disponible ? '<a class="btn btn-primario btn-bloque btn-grande" href="' + destino + '">Enviar solicitud</a>' : '<p class="texto-suave">Este producto está agotado por ahora.</p>') +
        (usuario ? '' : '<p class="texto-suave centrado mt-2 mb-0">Necesitas una cuenta para enviarla. Crearla toma menos de 2 minutos.</p>') +
        '</div></div></div>' +
        '<section class="mt-6"><h2>¿Quién lo cultiva?</h2><div class="tarjeta"><div class="productor-tarjeta wrap"><span class="avatar grande ' + esc(prod.avatar) + '">' + esc(prod.iniciales) + '</span>' +
        '<div style="flex:1;min-width:220px"><h3 class="mb-0">' + esc(prod.nombre) + '</h3><p class="verificado mb-0">' + IC.ok + ' Productor verificado por AgriMarket</p><p class="meta mb-0">' + IC.pin + ' ' + esc(prod.finca) + '</p></div>' +
        '<a class="btn btn-secundario" href="' + esc(prod.perfil) + '">Ver perfil</a></div></div></section>' +
        (otros.length ? '<section class="mt-6"><h2>Otros productos de ' + esc(prod.nombre.split(' ')[0]) + '</h2><div class="grid-productos">' + otros.map(tarjeta).join('') + '</div></section>' : '');
      if ($('barra-nombre')) {
        $('barra-nombre').textContent = p.nombre;
        $('barra-precio').textContent = pesos(p.precio);
        $('barra-unidad').textContent = '/ ' + p.unidad;
        $('barra-boton').href = destino;
        if (!disponible) { $('barra-accion').remove(); }
      }
    }
  }

  // ---------------------------------------------------------------
  // HU-10 Enviar solicitud de compra
  // ---------------------------------------------------------------
  var vistaSolicitud = $('vista-solicitud');
  if (vistaSolicitud) {
    var ps = AgriDatos.producto(q.get('id'));
    if (!usuario || usuario.rol !== 'comprador') {
      window.location.replace('login.html?p=' + encodeURIComponent(q.get('id') || ''));
      return;
    }
    if (!ps || ps.cantidad <= 0) {
      vistaSolicitud.innerHTML = '<div class="tarjeta centrado"><h1>Este producto ya no está disponible</h1><a class="btn btn-primario" href="catalogo-sesion.html">Ver otros productos</a></div>';
    } else {
      var prs = AgriDatos.usuario(ps.productor);
      var inicial = Math.min(3, ps.cantidad);
      vistaSolicitud.innerHTML =
        '<nav class="migas" aria-label="Ruta"><a href="catalogo-sesion.html">Productos</a> / <a href="producto.html?id=' + encodeURIComponent(ps.id) + '">' + esc(ps.nombre) + '</a> / <span>Solicitud</span></nav>' +
        '<div class="titulo-pagina animar"><h1>Enviar solicitud de compra</h1><p>Revisa la cantidad, elige cómo quieres recibirlo y, si quieres, deja un mensaje.</p></div>' +
        '<div class="panel-grid"><form class="tarjeta animar" id="form-solicitud" style="--retraso:.08s">' +
        '<div class="item-cabeza mb-5"><span class="miniatura"><img class="foto" src="' + esc(ps.foto) + '" alt=""></span><div><p class="item-titulo">' + esc(ps.nombre) + '</p>' +
        '<p class="mb-0"><span class="precio" style="font-size:19px">' + pesos(ps.precio) + '</span> <span class="texto-suave">/ ' + esc(ps.unidad) + '</span></p>' +
        '<p class="meta mb-0"><span class="verificado">' + IC.ok + '</span> ' + esc(prs.nombre) + ' · ' + esc(prs.mun) + '</p></div></div>' +
        '<div class="campo"><label for="cant">Cantidad (' + esc(AgriDatos.plural(ps.unidad, 2)) + ')</label>' +
        '<div class="cantidad" data-precio="' + ps.precio + '" data-total="total-sol" data-texto="cant-resumen" data-unidad="' + esc(ps.unidad) + '" data-plural="' + esc(AgriDatos.plural(ps.unidad, 2)) + '">' +
        '<button type="button" data-paso="menos" aria-label="Quitar uno">−</button><input id="cant" type="number" value="' + inicial + '" min="1" max="' + ps.cantidad + '"><button type="button" data-paso="mas" aria-label="Agregar uno">+</button></div>' +
        '<span class="ayuda">Hay ' + cant(ps, ps.cantidad) + ' disponibles.</span></div>' +
        '<fieldset class="campo" style="border:0;padding:0;margin:0 0 16px"><legend class="etiqueta">¿Cómo prefieres recibirlo?</legend><div class="opciones-entrega">' +
        ps.entregas.map(function (e, i) {
          return '<label class="opcion-entrega"><input type="radio" name="entrega" value="' + esc(e.titulo) + '"' + (i === 0 ? ' checked' : '') + '><div><strong>' + esc(e.titulo) + '</strong><span>' + esc(e.detalle) + '</span></div></label>';
        }).join('') + '</div></fieldset>' +
        '<div class="campo"><label for="mensaje">Mensaje para el productor <span class="opcional">(opcional)</span></label><textarea id="mensaje" maxlength="300" placeholder="Ej.: ¿Puedo recoger el sábado en la mañana?"></textarea></div>' +
        '<div class="aviso aviso-info">' + IC.info + '<p>Tu número de celular solo se comparte con el productor si acepta la solicitud.</p></div>' +
        '<div class="flex wrap gap-3"><button class="btn btn-primario btn-grande" type="submit">Enviar solicitud</button><a class="btn btn-texto" href="producto.html?id=' + encodeURIComponent(ps.id) + '">Cancelar</a></div></form>' +
        '<aside class="tarjeta pegajoso animar" style="--retraso:.16s"><h2>Resumen</h2><dl class="ficha"><dt>Producto</dt><dd>' + esc(ps.nombre) + '</dd><dt>Cantidad</dt><dd id="cant-resumen">' + cant(ps, inicial) + '</dd>' +
        '<dt>Precio</dt><dd>' + pesos(ps.precio) + ' / ' + esc(ps.unidad) + '</dd><dt>Total aproximado</dt><dd id="total-sol" class="precio" style="font-size:22px">' + pesos(inicial * ps.precio) + '</dd></dl>' +
        '<p class="texto-suave mb-0">AgriMarket no cobra por la solicitud. El pago y la entrega los acuerdas con el productor por WhatsApp.</p></aside></div>';

      $('form-solicitud').addEventListener('submit', function (e) {
        e.preventDefault();
        var n = Math.min(Math.max(parseInt($('cant').value, 10) || 1, 1), ps.cantidad);
        var entrega = vistaSolicitud.querySelector('input[name="entrega"]:checked').value;
        var nueva = AgriDatos.crearSolicitud({ producto: ps.id, comprador: usuario.id, cantidad: n, entrega: entrega, mensaje: $('mensaje').value.trim() });
        var b = this.querySelector('button[type="submit"]');
        b.disabled = true; b.innerHTML = '<span class="girador" aria-hidden="true"></span> Enviando solicitud…';
        setTimeout(function () { window.location.href = 'solicitud-enviada.html?id=' + nueva.id; }, 600);
      });
    }
  }

  // Confirmación de la solicitud
  var vistaEnviada = $('vista-enviada');
  if (vistaEnviada) {
    var se = AgriDatos.solicitud(q.get('id'));
    var pe = se && AgriDatos.producto(se.producto);
    var pre = pe && AgriDatos.usuario(pe.productor);
    if (se && pe) {
      vistaEnviada.querySelector('[data-detalle]').innerHTML = 'Le enviamos tu solicitud de <strong>' + cant(pe, se.cantidad) + ' de ' + esc(pe.nombre.toLowerCase()) + '</strong> a ' + esc(pre.nombre) + '.';
      vistaEnviada.querySelectorAll('[data-productor]').forEach(function (el) { el.textContent = pre.nombre.split(' ').slice(0, 2).join(' '); });
    }
  }

  // ---------------------------------------------------------------
  // HU-12 Comprador: mis solicitudes (con filtro por estado y cancelación)
  // ---------------------------------------------------------------
  var textos = { pendiente: 'Pendiente', aceptada: 'Aceptada', rechazada: 'Rechazada', cancelada: 'Cancelada' };

  function pestanas(nav, lista, etiquetas, pintar) {
    var actual = 'todas';
    function dibujar() {
      nav.innerHTML = etiquetas.map(function (e) {
        var n = e[0] === 'todas' ? lista().length : lista().filter(function (s) { return s.estado === e[0]; }).length;
        return '<a href="#" data-estado="' + e[0] + '"' + (e[0] === actual ? ' class="activo"' : '') + '>' + e[1] + ' (' + n + ')</a>';
      }).join('');
      pintar(actual);
    }
    nav.addEventListener('click', function (ev) {
      var a = ev.target.closest('[data-estado]');
      if (!a) { return; }
      ev.preventDefault();
      actual = a.getAttribute('data-estado');
      dibujar();
    });
    return dibujar;
  }

  var listaComprador = $('lista-mis-solicitudes');
  if (listaComprador) {
    if (!usuario) { window.location.replace('login.html'); return; }
    var mias = function () { return AgriDatos.deComprador(usuario.id); };
    var redibujar = pestanas($('pestanas-solicitudes'), mias,
      [['todas', 'Todas'], ['pendiente', 'Pendientes'], ['aceptada', 'Aceptadas'], ['rechazada', 'Rechazadas'], ['cancelada', 'Canceladas']],
      function (filtro) {
        var items = mias().filter(function (s) { return filtro === 'todas' || s.estado === filtro; });
        listaComprador.innerHTML = items.length ? items.map(function (s) {
          var p = AgriDatos.producto(s.producto) || { nombre: 'Producto retirado', unidad: 'unidad', foto: 'img/brote.svg', precio: 0 };
          var pr = AgriDatos.usuario(p.productor) || { nombre: '', mun: '' };
          var extra = '';
          if (s.estado === 'pendiente') { extra = '<button class="btn btn-peligro btn-sm" type="button" data-mvp-cancelar="' + s.id + '">Cancelar solicitud</button>'; }
          var nota = '';
          if (s.estado === 'pendiente') { nota = '<p class="texto-suave ancho-completo mb-0">Esperando respuesta de ' + esc(pr.nombre.split(' ')[0]) + '.</p>'; }
          if (s.estado === 'aceptada') {
            var msg = 'Hola, ' + pr.nombre.split(' ')[0] + '. Soy ' + usuario.nombre + ', te escribo por mi solicitud de ' + cant(p, s.cantidad) + ' de ' + p.nombre.toLowerCase() + ' en AgriMarket.';
            nota = '<div class="contacto-revelado ancho-completo"><div style="flex:1;min-width:220px"><strong>' + esc(pr.nombre.split(' ')[0]) + ' aceptó tu solicitud.</strong><br>Escríbele para acordar el pago y la entrega.</div><button class="btn btn-whatsapp btn-sm" type="button" data-whatsapp="' + esc(msg) + '">' + IC.wa + ' Escribir por WhatsApp</button></div>';
          }
          if (s.estado === 'rechazada') { nota = '<p class="mensaje-cliente ancho-completo">' + (s.motivo ? '“' + esc(s.motivo) + '”' : 'El productor no dejó mensaje.') + '</p>'; }
          return '<article class="item"><div class="item-cabeza"><span class="miniatura"><img class="foto cargada" src="' + esc(p.foto) + '" alt=""></span><div>' +
            '<p class="item-titulo">' + esc(p.nombre) + ' · ' + cant(p, s.cantidad) + '</p><div class="item-datos"><span>' + esc(pr.nombre) + ' · ' + esc(pr.mun) + '</span><span>' + IC.camion + ' ' + esc(s.entrega) + '</span><span>' + fecha(s.fecha) + '</span><span>Total aprox. <strong>' + pesos(s.cantidad * p.precio) + '</strong></span></div></div></div>' +
            '<div class="item-acciones"><span class="estado ' + s.estado + '">' + textos[s.estado] + '</span>' + extra + '</div>' + nota + '</article>';
        }).join('') : '<div class="tarjeta centrado"><p class="mb-0">No tienes solicitudes en este estado.</p><a class="btn btn-secundario mt-4" href="catalogo-sesion.html">Ver productos</a></div>';
      });
    redibujar();
    listaComprador.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-mvp-cancelar]');
      if (!b) { return; }
      abrirModal('modal-cancelar', function () {
        AgriDatos.responder(b.getAttribute('data-mvp-cancelar'), 'cancelada', '');
        redibujar();
        mostrarAviso('Cancelaste la solicitud. El productor ya no la verá como pendiente.');
      });
    });
  }

  // ---------------------------------------------------------------
  // HU-11 Productor: aceptar o rechazar solicitudes recibidas
  // ---------------------------------------------------------------
  var listaProductor = $('lista-recibidas');
  if (listaProductor) {
    if (!usuario || usuario.rol !== 'productor') { window.location.replace('login.html'); return; }
    var recibidas = function () { return AgriDatos.paraProductor(usuario.id); };
    var redibujarR = pestanas($('pestanas-recibidas'), recibidas,
      [['todas', 'Todas'], ['pendiente', 'Nuevas'], ['aceptada', 'Aceptadas'], ['rechazada', 'Rechazadas']],
      function (filtro) {
        var items = recibidas().filter(function (s) { return filtro === 'todas' || s.estado === filtro; });
        listaProductor.innerHTML = items.length ? items.map(function (s) {
          var p = AgriDatos.producto(s.producto);
          var c = AgriDatos.usuario(s.comprador) || { nombre: 'Comprador', barrio: '' };
          var acciones = '';
          var nota = s.mensaje ? '<p class="mensaje-cliente ancho-completo">“' + esc(s.mensaje) + '”</p>' : '';
          if (s.estado === 'pendiente') {
            acciones = '<button class="btn btn-texto btn-sm" type="button" data-mvp-rechazar="' + s.id + '">Rechazar</button><button class="btn btn-primario btn-sm" type="button" data-mvp-aceptar="' + s.id + '">Aceptar</button>';
          }
          if (s.estado === 'aceptada') {
            var msg = 'Hola, ' + c.nombre.split(' ')[0] + '. Soy ' + usuario.nombre.split(' ')[0] + ' de AgriMarket. Acepté tu solicitud de ' + cant(p, s.cantidad) + ' de ' + p.nombre.toLowerCase() + '. ¿Cuadramos el pago y la entrega?';
            nota += '<div class="contacto-revelado ancho-completo"><div style="flex:1;min-width:220px"><strong>Datos del comprador</strong><br>' + esc(c.nombre) + ' · ' + esc(c.barrio) + '</div><button class="btn btn-whatsapp btn-sm" type="button" data-whatsapp="' + esc(msg) + '">' + IC.wa + ' Escribir a ' + esc(c.nombre.split(' ')[0]) + '</button></div>';
          }
          if (s.estado === 'rechazada' && s.motivo) { nota += '<p class="texto-suave ancho-completo mb-0">Tu respuesta: “' + esc(s.motivo) + '”</p>'; }
          var etiqueta = s.estado === 'pendiente' ? 'Nueva' : textos[s.estado];
          return '<article class="item"><div class="item-cabeza"><span class="miniatura"><img class="foto cargada" src="' + esc(p.foto) + '" alt=""></span><div>' +
            '<p class="item-titulo">' + esc(p.nombre) + ' · ' + cant(p, s.cantidad) + '</p><div class="item-datos"><span>' + esc(c.nombre) + ' · ' + esc(c.barrio) + '</span><span>' + IC.camion + ' ' + esc(s.entrega) + '</span><span>' + fecha(s.fecha) + '</span></div></div></div>' +
            '<div class="item-acciones"><span class="estado ' + (s.estado === 'pendiente' ? 'pendiente' : s.estado) + '">' + etiqueta + '</span>' + acciones + '</div>' + nota + '</article>';
        }).join('') : '<div class="tarjeta centrado"><p class="mb-0">No hay solicitudes en este estado.</p></div>';
        var pend = recibidas().filter(function (s) { return s.estado === 'pendiente'; }).length;
        document.querySelectorAll('a[href="solicitudes-recibidas.html"] .contador').forEach(function (c) { c.textContent = pend; c.hidden = !pend; });
      });
    redibujarR();
    listaProductor.addEventListener('click', function (ev) {
      var a = ev.target.closest('[data-mvp-aceptar]');
      var r = ev.target.closest('[data-mvp-rechazar]');
      if (a) {
        var res = AgriDatos.responder(a.getAttribute('data-mvp-aceptar'), 'aceptada');
        if (!res.ok) { mostrarAviso(res.error); return; }
        redibujarR();
        mostrarAviso('Aceptaste la solicitud. Te quedan ' + cant(res.producto, res.producto.cantidad) + ' de ' + res.producto.nombre.toLowerCase() + '.');
      }
      if (r) {
        var motivo = $('motivo-rechazo');
        motivo.value = '';
        abrirModal('modal-rechazar', function () {
          AgriDatos.responder(r.getAttribute('data-mvp-rechazar'), 'rechazada', motivo.value.trim());
          redibujarR();
          mostrarAviso('Le avisamos al comprador que no puedes atender esta solicitud.');
        });
      }
    });
  }

  // ---------------------------------------------------------------
  // HU-07 Productor: mis productos (cantidad y estado)
  // ---------------------------------------------------------------
  var tablaProductos = $('tabla-mis-productos');
  if (tablaProductos) {
    if (!usuario || usuario.rol !== 'productor') { window.location.replace('login.html'); return; }
    var estadoDe = function (p) { return !p.activo ? 'inactivo' : (p.cantidad <= 0 ? 'agotado' : 'activo'); };
    var misProductos = function () { return AgriDatos.deProductor(usuario.id).map(function (p) { p.estado = estadoDe(p); return p; }).reverse(); };
    var nombresEstado = { activo: 'Activo', agotado: 'Agotado', inactivo: 'Inactivo' };
    var redibujarP = pestanas($('pestanas-productos'), misProductos,
      [['todas', 'Todos'], ['activo', 'Activos'], ['agotado', 'Agotados'], ['inactivo', 'Inactivos']],
      function (filtro) {
        tablaProductos.innerHTML = misProductos().filter(function (p) { return filtro === 'todas' || p.estado === filtro; }).map(function (p) {
          return '<tr><td data-label="Producto"><div class="item-cabeza"><span class="miniatura"><img class="foto cargada" src="' + esc(p.foto) + '" alt=""></span><a href="producto.html?id=' + encodeURIComponent(p.id) + '"><strong>' + esc(p.nombre) + '</strong></a></div></td>' +
            '<td data-label="Precio">' + pesos(p.precio) + ' / ' + esc(p.unidad) + '</td><td data-label="Disponible">' + cant(p, p.cantidad) + '</td>' +
            '<td data-label="Estado"><span class="estado ' + p.estado + '">' + nombresEstado[p.estado] + '</span></td>' +
            '<td class="acciones-celda"><div class="item-acciones"><button class="btn btn-texto btn-sm" type="button" data-mvp-cantidad="' + p.id + '">Cambiar cantidad</button>' +
            '<button class="btn btn-texto btn-sm" type="button" data-mvp-alternar="' + p.id + '">' + (p.activo ? 'Desactivar' : 'Activar') + '</button></div></td></tr>';
        }).join('') || '<tr><td colspan="5" class="centrado">No hay productos en este estado.</td></tr>';
      });
    redibujarP();
    tablaProductos.addEventListener('click', function (ev) {
      var al = ev.target.closest('[data-mvp-alternar]');
      var ca = ev.target.closest('[data-mvp-cantidad]');
      if (al) {
        var pa = AgriDatos.producto(al.getAttribute('data-mvp-alternar'));
        AgriDatos.actualizarProducto(pa.id, { activo: !pa.activo });
        redibujarP();
        mostrarAviso(pa.activo ? pa.nombre + ' ya no aparece en el catálogo.' : pa.nombre + ' volvió a aparecer en el catálogo.');
      }
      if (ca) {
        var pc = AgriDatos.producto(ca.getAttribute('data-mvp-cantidad'));
        var campo = $('nueva-cantidad');
        campo.value = pc.cantidad;
        $('cantidad-producto').textContent = '¿Cuántas ' + AgriDatos.plural(pc.unidad, 2) + ' de ' + pc.nombre.toLowerCase() + ' tienes disponibles ahora?';
        abrirModal('modal-cantidad', function () {
          var n = Math.max(parseInt(campo.value, 10) || 0, 0);
          AgriDatos.actualizarProducto(pc.id, { cantidad: n });
          redibujarP();
          mostrarAviso('Guardamos la cantidad: ' + cant(pc, n) + ' de ' + pc.nombre.toLowerCase() + '.');
        });
      }
    });
  }

  // Panel del productor: números reales
  document.querySelectorAll('[data-mvp-cifra]').forEach(function (el) {
    if (!usuario) { return; }
    var tipo = el.getAttribute('data-mvp-cifra');
    var valor = 0;
    if (tipo === 'nuevas') { valor = AgriDatos.paraProductor(usuario.id).filter(function (s) { return s.estado === 'pendiente'; }).length; }
    if (tipo === 'activos') { valor = AgriDatos.deProductor(usuario.id).filter(function (p) { return p.activo && p.cantidad > 0; }).length; }
    if (tipo === 'agotados') { valor = AgriDatos.deProductor(usuario.id).filter(function (p) { return p.activo && p.cantidad <= 0; }).length; }
    if (tipo === 'aceptadas') { valor = AgriDatos.paraProductor(usuario.id).filter(function (s) { return s.estado === 'aceptada'; }).length; }
    el.textContent = valor;
    el.setAttribute('data-contar', valor);
  });
  var panelNuevas = $('panel-nuevas');
  if (panelNuevas && usuario) {
    var nuevas = AgriDatos.paraProductor(usuario.id).filter(function (s) { return s.estado === 'pendiente'; });
    panelNuevas.innerHTML = nuevas.length ? nuevas.slice(0, 4).map(function (s) {
      var p = AgriDatos.producto(s.producto);
      var c = AgriDatos.usuario(s.comprador) || { nombre: 'Comprador', barrio: '' };
      return '<article class="item"><div><p class="item-titulo">' + esc(p.nombre) + ' · ' + cant(p, s.cantidad) + '</p><div class="item-datos"><span>' + esc(c.nombre) + ' · ' + esc(c.barrio) + '</span><span>' + fecha(s.fecha) + '</span><span>' + esc(s.entrega) + '</span></div>' +
        (s.mensaje ? '<p class="mensaje-cliente mt-2">“' + esc(s.mensaje) + '”</p>' : '') + '</div><div class="item-acciones"><a class="btn btn-primario btn-sm" href="solicitudes-recibidas.html">Revisar</a></div></article>';
    }).join('') : '<p class="texto-suave mb-0">No tienes solicitudes nuevas.</p>';
  }
  var panelProductos = $('panel-productos');
  if (panelProductos && usuario) {
    panelProductos.innerHTML = AgriDatos.deProductor(usuario.id).slice().reverse().slice(0, 5).map(function (p) {
      var est = !p.activo ? ['inactivo', 'Inactivo'] : (p.cantidad <= 0 ? ['agotado', 'Agotado'] : ['activo', 'Activo']);
      return '<div class="item-cabeza"><span class="miniatura"><img class="foto cargada" src="' + esc(p.foto) + '" alt=""></span><div style="flex:1"><p class="item-titulo">' + esc(p.nombre) + '</p><span class="texto-suave">' + cant(p, p.cantidad) + '</span></div><span class="estado ' + est[0] + '">' + est[1] + '</span></div>';
    }).join('');
  }
  // Contadores del menú con datos reales
  if (usuario) {
    var pendientesProd = usuario.rol === 'productor' ? AgriDatos.paraProductor(usuario.id).filter(function (s) { return s.estado === 'pendiente'; }).length : 0;
    var pendientesComp = usuario.rol === 'comprador' ? AgriDatos.deComprador(usuario.id).filter(function (s) { return s.estado === 'pendiente'; }).length : 0;
    document.querySelectorAll('a[href="solicitudes-recibidas.html"] .contador').forEach(function (c) { c.textContent = pendientesProd; c.hidden = !pendientesProd; });
    document.querySelectorAll('a[href="mis-solicitudes.html"] .contador').forEach(function (c) { c.textContent = pendientesComp; c.hidden = !pendientesComp; });
  }
  document.querySelectorAll('[data-mvp-nombre]').forEach(function (el) {
    if (usuario) { el.textContent = usuario.nombre.split(' ')[0]; }
  });
})();

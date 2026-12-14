// AgriMarket MVP - capa de datos
// Guarda productos, solicitudes y la sesión en el navegador (localStorage).
// Cada función hace una sola operación, como lo haría un servicio del backend,
// para que más adelante se pueda cambiar por llamadas a una API sin tocar las pantallas.

var AgriDatos = (function () {
  var CLAVE = 'agrimarket.v1';
  var PLURALES = {"kilo": "kilos", "libra": "libras", "unidad": "unidades", "docena": "docenas", "atado": "atados", "bulto": "bultos"};

  var SEMILLA = {
    productos: [
      {
        "id": "uchuva", "nombre": "Uchuva", "cat": "Frutas", "precio": 5000, "unidad": "libra", "cantidad": 0,
        "desc": "Uchuva con capacho, cultivada al aire libre.", "origen": "Finca El Arrayán, vereda Río Frío, Tabio",
        "cosecha": "Cada 15 días", "entregas": [{"titulo": "Recoger en la finca", "detalle": "Vereda Río Frío, Tabio · sábados de 8 a. m. a 12 m."}],
        "productor": "rosa", "foto": "img/fotos/uchuva.jpg", "activo": true, "creado": "2026-11-15"
      },
      {
        "id": "fresa",
        "nombre": "Fresa",
        "cat": "Frutas",
        "precio": 7500,
        "unidad": "libra",
        "cantidad": 20,
        "desc": "Fresa variedad Albión cultivada en invernadero. Se cosecha los martes y viernes, así que llega con máximo dos días de recogida.",
        "origen": "Finca El Arrayán, vereda Río Frío, Tabio",
        "cosecha": "Martes y viernes",
        "entregas": [
          {
            "titulo": "Recoger en la finca",
            "detalle": "Vereda Río Frío, Tabio · sábados de 8 a. m. a 12 m."
          },
          {
            "titulo": "Punto de encuentro en Bogotá",
            "detalle": "Portal Norte · sábados a las 2 p. m."
          },
          {
            "titulo": "Domicilio",
            "detalle": "Norte de Bogotá y Chía · el costo se acuerda por WhatsApp"
          }
        ],
        "productor": "rosa",
        "foto": "img/fotos/fresa.jpg",
        "activo": true,
        "creado": "2026-11-28"
      },
      {
        "id": "huevos",
        "nombre": "Huevos campesinos",
        "cat": "Huevos",
        "precio": 9500,
        "unidad": "docena",
        "cantidad": 30,
        "desc": "Huevos de gallinas criollas que andan sueltas en el pasto. Vienen de tamaños mezclados.",
        "origen": "Granja Los Pinos, vereda Chacal, Tenjo",
        "cosecha": "Todos los días",
        "entregas": [
          {
            "titulo": "Recoger en la granja",
            "detalle": "Vereda Chacal, Tenjo · lunes a sábado"
          },
          {
            "titulo": "Domicilio",
            "detalle": "Suba y Engativá · jueves, el costo se acuerda por WhatsApp"
          }
        ],
        "productor": "martha",
        "foto": "img/fotos/huevos.jpg",
        "activo": true,
        "creado": "2026-11-27"
      },
      {
        "id": "papa",
        "nombre": "Papa pastusa",
        "cat": "Tubérculos",
        "precio": 3200,
        "unidad": "kilo",
        "cantidad": 150,
        "desc": "Papa pastusa lavada, de tamaño mediano y grande. También se puede pedir por bulto.",
        "origen": "Finca Santa Lucía, vereda La Pradera, Subachoque",
        "cosecha": "Cada 15 días",
        "entregas": [
          {
            "titulo": "Recoger en la finca",
            "detalle": "Vereda La Pradera, Subachoque · todos los días"
          },
          {
            "titulo": "Punto de encuentro en Bogotá",
            "detalle": "Calle 80 con Avenida Boyacá · viernes en la tarde"
          }
        ],
        "productor": "jorge",
        "foto": "img/fotos/papa.jpg",
        "activo": true,
        "creado": "2026-11-26"
      },
      {
        "id": "lechuga",
        "nombre": "Lechuga crespa",
        "cat": "Verduras y hortalizas",
        "precio": 2000,
        "unidad": "unidad",
        "cantidad": 35,
        "desc": "Lechuga crespa verde que se corta el mismo día de la entrega.",
        "origen": "Finca Los Cerezos, vereda La Tribuna, Facatativá",
        "cosecha": "Martes y sábado",
        "entregas": [
          {
            "titulo": "Recoger en la finca",
            "detalle": "Vereda La Tribuna, Facatativá"
          },
          {
            "titulo": "Punto de encuentro en Bogotá",
            "detalle": "Fontibón, cerca a la Calle 13 · sábados en la mañana"
          }
        ],
        "productor": "luis",
        "foto": "img/fotos/lechuga.jpg",
        "activo": true,
        "creado": "2026-11-25"
      },
      {
        "id": "mora",
        "nombre": "Mora de Castilla",
        "cat": "Frutas",
        "precio": 6000,
        "unidad": "libra",
        "cantidad": 12,
        "desc": "Mora de Castilla cultivada al aire libre. Se recoge madura, lista para jugo o mermelada.",
        "origen": "Finca El Arrayán, vereda Río Frío, Tabio",
        "cosecha": "Miércoles",
        "entregas": [
          {
            "titulo": "Recoger en la finca",
            "detalle": "Vereda Río Frío, Tabio · sábados de 8 a. m. a 12 m."
          },
          {
            "titulo": "Punto de encuentro en Bogotá",
            "detalle": "Portal Norte · sábados a las 2 p. m."
          },
          {
            "titulo": "Domicilio",
            "detalle": "Norte de Bogotá y Chía · el costo se acuerda por WhatsApp"
          }
        ],
        "productor": "rosa",
        "foto": "img/fotos/mora.jpg",
        "activo": true,
        "creado": "2026-11-24"
      },
      {
        "id": "zanahoria",
        "nombre": "Zanahoria",
        "cat": "Verduras y hortalizas",
        "precio": 2800,
        "unidad": "kilo",
        "cantidad": 60,
        "desc": "Zanahoria lavada y de tamaño parejo.",
        "origen": "Finca Los Cerezos, vereda La Tribuna, Facatativá",
        "cosecha": "Cada semana",
        "entregas": [
          {
            "titulo": "Recoger en la finca",
            "detalle": "Vereda La Tribuna, Facatativá"
          },
          {
            "titulo": "Punto de encuentro en Bogotá",
            "detalle": "Fontibón, cerca a la Calle 13 · sábados en la mañana"
          }
        ],
        "productor": "luis",
        "foto": "img/fotos/zanahoria.jpg",
        "activo": true,
        "creado": "2026-11-23"
      },
      {
        "id": "cuajada",
        "nombre": "Cuajada campesina",
        "cat": "Lácteos",
        "precio": 12000,
        "unidad": "libra",
        "cantidad": 15,
        "desc": "Cuajada fresca hecha con leche del día y envuelta en hoja de plátano.",
        "origen": "Finca El Encanto, vereda Chuntame, Cajicá",
        "cosecha": "Todos los días",
        "entregas": [
          {
            "titulo": "Recoger en la finca",
            "detalle": "Vereda Chuntame, Cajicá · todos los días"
          },
          {
            "titulo": "Domicilio",
            "detalle": "Chía, Cajicá y Usaquén · el costo se acuerda por WhatsApp"
          }
        ],
        "productor": "ana",
        "foto": "img/fotos/cuajada.jpg",
        "activo": true,
        "creado": "2026-11-22"
      },
      {
        "id": "arveja",
        "nombre": "Arveja verde",
        "cat": "Granos",
        "precio": 5500,
        "unidad": "libra",
        "cantidad": 40,
        "desc": "Arveja verde en vaina, recogida el día anterior a la entrega.",
        "origen": "Finca Santa Lucía, vereda La Pradera, Subachoque",
        "cosecha": "Lunes y jueves",
        "entregas": [
          {
            "titulo": "Recoger en la finca",
            "detalle": "Vereda La Pradera, Subachoque · todos los días"
          },
          {
            "titulo": "Punto de encuentro en Bogotá",
            "detalle": "Calle 80 con Avenida Boyacá · viernes en la tarde"
          }
        ],
        "productor": "jorge",
        "foto": "img/fotos/arveja.jpg",
        "activo": true,
        "creado": "2026-11-21"
      },
      {
        "id": "cilantro",
        "nombre": "Cilantro",
        "cat": "Hierbas aromáticas",
        "precio": 1500,
        "unidad": "atado",
        "cantidad": 25,
        "desc": "Atado grande de cilantro sembrado en la huerta de la granja, sin químicos.",
        "origen": "Granja Los Pinos, vereda Chacal, Tenjo",
        "cosecha": "Lunes, miércoles y viernes",
        "entregas": [
          {
            "titulo": "Recoger en la granja",
            "detalle": "Vereda Chacal, Tenjo · lunes a sábado"
          },
          {
            "titulo": "Domicilio",
            "detalle": "Suba y Engativá · jueves, el costo se acuerda por WhatsApp"
          }
        ],
        "productor": "martha",
        "foto": "img/fotos/cilantro.jpg",
        "activo": true,
        "creado": "2026-11-20"
      }
    ],
    usuarios: {
      "jorge": {
        "id": "jorge",
        "nombre": "Jorge Enrique Pinzón",
        "mun": "Subachoque",
        "finca": "Finca Santa Lucía, vereda La Pradera, Subachoque",
        "avatar": "tierra",
        "iniciales": "JE",
        "perfil": "productor-jorge.html",
        "rol": "productor"
      },
      "martha": {
        "id": "martha",
        "nombre": "Martha Lucía Rozo",
        "mun": "Tenjo",
        "finca": "Granja Los Pinos, vereda Chacal, Tenjo",
        "avatar": "maiz",
        "iniciales": "ML",
        "perfil": "productor-martha.html",
        "rol": "productor"
      },
      "ana": {
        "id": "ana",
        "nombre": "Ana Beatriz Sierra",
        "mun": "Cajicá",
        "finca": "Finca El Encanto, vereda Chuntame, Cajicá",
        "avatar": "tierra",
        "iniciales": "AB",
        "perfil": "productor-ana.html",
        "rol": "productor"
      },
      "rosa": {
        "id": "rosa",
        "nombre": "Rosa Elena Cárdenas",
        "mun": "Tabio",
        "finca": "Finca El Arrayán, vereda Río Frío, Tabio",
        "avatar": "",
        "iniciales": "RE",
        "perfil": "productor-rosa.html",
        "rol": "productor"
      },
      "luis": {
        "id": "luis",
        "nombre": "Luis Alberto Garzón",
        "mun": "Facatativá",
        "finca": "Finca Los Cerezos, vereda La Tribuna, Facatativá",
        "avatar": "",
        "iniciales": "LA",
        "perfil": "productor-luis.html",
        "rol": "productor"
      },
      "laura": {
        "id": "laura",
        "nombre": "Laura Gómez",
        "rol": "comprador",
        "barrio": "Suba",
        "iniciales": "LG"
      },
      "camilo": {
        "id": "camilo",
        "nombre": "Camilo Ruiz",
        "rol": "comprador",
        "barrio": "Chapinero",
        "iniciales": "CR"
      },
      "diana": {
        "id": "diana",
        "nombre": "Diana Patricia Peña",
        "rol": "comprador",
        "barrio": "Usaquén",
        "iniciales": "DP"
      },
      "admin": {
        "id": "admin",
        "nombre": "Equipo AgriMarket",
        "rol": "admin",
        "iniciales": "AM"
      }
    },
    solicitudes: [
      { id: 's1', producto: 'mora', comprador: 'camilo', cantidad: 2, entrega: 'Punto de encuentro en Bogotá', mensaje: '¿La puedo recoger el sábado?', estado: 'pendiente', motivo: '', fecha: '2026-12-10' },
      { id: 's2', producto: 'fresa', comprador: 'diana', cantidad: 5, entrega: 'Domicilio', mensaje: '', estado: 'aceptada', motivo: '', fecha: '2026-12-08' },
      { id: 's3', producto: 'huevos', comprador: 'laura', cantidad: 2, entrega: 'Domicilio', mensaje: '', estado: 'aceptada', motivo: '', fecha: '2026-12-07' },
      { id: 's4', producto: 'papa', comprador: 'laura', cantidad: 10, entrega: 'Punto de encuentro en Bogotá', mensaje: '', estado: 'rechazada', motivo: 'Esta semana no alcanzo con esa cantidad. Vuelva a pedir el lunes.', fecha: '2026-12-05' }
    ],
    sesion: null
  };

  function copia(o) { return JSON.parse(JSON.stringify(o)); }

  function leer() {
    try {
      var guardado = localStorage.getItem(CLAVE);
      if (guardado) { return JSON.parse(guardado); }
    } catch (e) { /* si el navegador bloquea localStorage, se trabaja en memoria */ }
    var datos = copia(SEMILLA);
    escribir(datos);
    return datos;
  }

  function escribir(datos) {
    try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) { /* sin espacio */ }
  }

  function hoy() {
    var f = new Date();
    return f.getFullYear() + '-' + String(f.getMonth() + 1).padStart(2, '0') + '-' + String(f.getDate()).padStart(2, '0');
  }

  function slug(texto) {
    return texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  return {
    plural: function (unidad, n) { return n === 1 ? unidad : (PLURALES[unidad] || unidad + 's'); },
    reiniciar: function () { escribir(copia(SEMILLA)); },

    // ---- sesión
    sesion: function () { var d = leer(); return d.sesion ? d.usuarios[d.sesion] || null : null; },
    ingresar: function (idUsuario) { var d = leer(); d.sesion = idUsuario; escribir(d); return d.usuarios[idUsuario]; },
    salir: function () { var d = leer(); d.sesion = null; escribir(d); },
    usuario: function (id) { return leer().usuarios[id] || null; },

    // ---- productos
    productos: function () { return leer().productos; },
    producto: function (id) { return leer().productos.filter(function (p) { return p.id === id; })[0] || null; },
    visibles: function () {
      return leer().productos.filter(function (p) { return p.activo && p.cantidad > 0; })
        .sort(function (a, b) { return a.creado < b.creado ? 1 : -1; });
    },
    deProductor: function (idProductor) { return leer().productos.filter(function (p) { return p.productor === idProductor; }); },
    crearProducto: function (datos) {
      var d = leer();
      var productor = d.usuarios[datos.productor];
      var id = slug(datos.nombre) + '-' + Date.now().toString(36);
      var nuevo = {
        id: id, nombre: datos.nombre, cat: datos.cat || 'Frutas', precio: datos.precio, unidad: datos.unidad,
        cantidad: datos.cantidad, desc: datos.desc || '', origen: productor.finca, cosecha: 'Se acuerda con el productor',
        entregas: [{ titulo: 'Recoger en la finca', detalle: productor.finca }], productor: datos.productor,
        foto: datos.foto, activo: true, creado: hoy() + 'T' + new Date().toTimeString().slice(0, 8)
      };
      d.productos.push(nuevo);
      escribir(d);
      return nuevo;
    },
    actualizarProducto: function (id, cambios) {
      var d = leer();
      d.productos.forEach(function (p) { if (p.id === id) { Object.keys(cambios).forEach(function (k) { p[k] = cambios[k]; }); } });
      escribir(d);
    },

    // ---- solicitudes
    solicitudes: function () { return leer().solicitudes; },
    solicitud: function (id) { return leer().solicitudes.filter(function (s) { return s.id === id; })[0] || null; },
    deComprador: function (idComprador) {
      return leer().solicitudes.filter(function (s) { return s.comprador === idComprador; }).reverse();
    },
    paraProductor: function (idProductor) {
      var d = leer();
      var mios = d.productos.filter(function (p) { return p.productor === idProductor; }).map(function (p) { return p.id; });
      return d.solicitudes.filter(function (s) { return mios.indexOf(s.producto) !== -1; }).reverse();
    },
    crearSolicitud: function (datos) {
      var d = leer();
      var nueva = {
        id: 's' + Date.now().toString(36), producto: datos.producto, comprador: datos.comprador,
        cantidad: datos.cantidad, entrega: datos.entrega, mensaje: datos.mensaje || '',
        estado: 'pendiente', motivo: '', fecha: hoy()
      };
      d.solicitudes.push(nueva);
      escribir(d);
      return nueva;
    },
    // Al aceptar se descuenta la cantidad del producto (RF-19 y RF-20)
    responder: function (id, estado, motivo) {
      var d = leer();
      var s = d.solicitudes.filter(function (x) { return x.id === id; })[0];
      if (!s || s.estado !== 'pendiente') { return { ok: false, error: 'La solicitud ya no está pendiente.' }; }
      var p = d.productos.filter(function (x) { return x.id === s.producto; })[0];
      if (estado === 'aceptada') {
        if (!p || p.cantidad < s.cantidad) { return { ok: false, error: 'No tienes cantidad suficiente para aceptarla.' }; }
        p.cantidad -= s.cantidad;
      }
      s.estado = estado;
      s.motivo = motivo || '';
      escribir(d);
      return { ok: true, solicitud: s, producto: p };
    }
  };
})();

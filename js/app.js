/* ══════════════════════════════════════════════════════════
   CONCILIACIONES · NUMMEROS — pantallas
   Páginas: Tablero · CPO semanal · Pagos a repartidores · Costos fijos (Rendición, Ingresos, Pagos, Plantilla) · Ajustes · Bitácora
   ══════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var C = window.CONCI, D = window.DATOS, raiz = document.getElementById('raiz');
  var N_PATH = 'M0 427 L0 728 L136 728 L136 634 Z M410 0 L410 85 L546 292 L546 0 Z M0 0 L148 0 L410 458.5 L410 341 L546 548 L546 728 L401.71 728 L136 263 L136 379 L0 172 Z';
  var S = { pagina: 'tablero', oscuro: leerLocal('conci_oscuro') === '1', anio: null, mes: null, cache: {} };

  /* ══════════ utilidades ══════════ */
  function leerLocal(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function guardarLocal(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(n) {
    var v = Number(n) || 0, neg = v < 0, p = Math.abs(v).toFixed(2).split('.');
    return (neg ? '−' : '') + p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + p[1];
  }
  function bs(n) { return 'Bs ' + num(n); }
  function celdaN(n, colorear) { var v = Number(n) || 0, cl = colorear ? (v < -0.009 ? ' neg' : (v > 0.009 ? ' pos' : '')) : ''; return '<td class="n' + cl + '">' + num(v) + '</td>'; }
  /* Acepta 1.234,56 · 1234,56 · 1234.56 · 1,234.56 */
  function leerMonto(t) {
    var s = String(t == null ? '' : t).trim().replace(/[^\d.,-]/g, '');
    if (!s) return 0;
    var uc = s.lastIndexOf(','), up = s.lastIndexOf('.');
    if (uc > up) s = s.replace(/\./g, '').replace(',', '.');
    else if (up > uc && uc >= 0) s = s.replace(/,/g, '');
    else if (uc < 0 && (s.match(/\./g) || []).length > 1) s = s.replace(/\./g, '');
    return D.r2(parseFloat(s) || 0);
  }
  function fechaCorta(iso) { if (!iso) return ''; var p = String(iso).slice(0, 10).split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : iso; }
  function fechaHora(d) { if (!d) return ''; d = d instanceof Date ? d : new Date(d); return d.toLocaleString('es-BO', { dateStyle: 'short', timeStyle: 'short' }); }
  function aviso(t) {
    var a = document.createElement('div'); a.className = 'aviso-flot'; a.setAttribute('role', 'status'); a.textContent = t;
    document.body.appendChild(a); setTimeout(function () { a.remove(); }, 3800);
  }
  function anillo() { return '<span class="nm-anillo"><svg viewBox="0 0 36 36" aria-hidden="true"><circle class="nm-pista" cx="18" cy="18" r="15.9"/><circle class="nm-arco" cx="18" cy="18" r="15.9"/></svg></span>'; }
  function cargando(t) {
    return '<div class="nm-carga"><svg viewBox="0 0 546 728" role="img" aria-label="Cargando"><clipPath id="nmLl"><rect class="nm-ola" x="0" y="0" width="546" height="728"/></clipPath>' +
      '<path class="base" d="' + N_PATH + '"/><path class="lleno" clip-path="url(#nmLl)" d="' + N_PATH + '"/></svg><b style="font-family:var(--font-display);font-size:18px">Actualizando datos</b><span class="muted">' + esc(t || '') + '</span></div>';
  }
  function vacio(t, d) { return '<div class="vacio"><b>' + esc(t) + '</b>' + esc(d || '') + '</div>'; }
  function chip(t, tipo) { return '<span class="chip ' + (tipo || '') + '">' + esc(t) + '</span>'; }

  var ICONOS = {
    tablero: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',
    cpo: 'M3 7h18M3 12h18M3 17h12M17 15l2 2 4-4',
    repartidores: 'M5 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0M15 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0M7 18h8M13 6h3l3 6M4 12h11',
    rendicion: 'M4 4h16v16H4zM8 9h8M8 13h8M8 17h5',
    ingresos: 'M12 19V5M5 12l7-7 7 7',
    egresos: 'M12 5v14M5 12l7 7 7-7',
    plantilla: 'M6 3h9l5 5v13H6zM14 3v6h6',
    ajustes: 'M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6M19 12h2M3 12h2M12 3v2M12 19v2',
    bitacora: 'M4 5h16M4 10h16M4 15h10M4 20h7',
    menu: 'M3 6h18M3 12h18M3 18h18', sol: 'M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8M12 2v2M12 20v2M4 12H2M22 12h-2',
    luna: 'M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z', recargar: 'M20 11a8 8 0 1 0-2 5.5M20 4v7h-7', salir: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10',
    excel: 'M4 3h16v18H4zM8 8l8 8M16 8l-8 8', mas: 'M12 5v14M5 12h14', traer: 'M12 3v12M7 10l5 5 5-5M5 21h14'
  };
  function ic(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (ICONOS[n] || '') + '"/></svg>'; }

  /* ══════════ Excel ══════════ */
  function excel(nombre, hojas) {
    if (!window.XLSX) { aviso('La herramienta de Excel todavía está cargando. Intenta en un momento.'); return; }
    var lib = XLSX.utils.book_new();
    hojas.forEach(function (h) {
      var ws = XLSX.utils.aoa_to_sheet(h.filas);
      ws['!cols'] = h.filas[0].map(function (_, i) { return { wch: i === 0 ? 14 : 16 }; });
      XLSX.utils.book_append_sheet(lib, ws, h.nombre.slice(0, 31));
    });
    XLSX.writeFile(lib, nombre + '.xlsx');
  }

  /* ══════════ ventanas ══════════ */
  function ventana(titulo, cuerpo, botones) {
    var v = document.createElement('div'); v.className = 'velo';
    v.innerHTML = '<div class="ventana" role="dialog" aria-modal="true" aria-label="' + esc(titulo) + '"><h2>' + esc(titulo) + '</h2><div class="vc">' + cuerpo + '</div><div class="botones"></div></div>';
    var cont = v.querySelector('.botones');
    function cerrar() { v.remove(); document.removeEventListener('keydown', tecla); }
    function tecla(e) { if (e.key === 'Escape') cerrar(); }
    (botones || [{ t: 'Cerrar' }]).forEach(function (b) {
      var x = document.createElement('button'); x.type = 'button'; x.className = 'btn ' + (b.clase || (b.fn ? '' : 'sec')); x.innerHTML = b.t;
      x.addEventListener('click', function () {
        if (!b.fn) return cerrar();
        var r = b.fn(v, x);
        if (r && r.then) {
          var txt = x.innerHTML; x.disabled = true; x.innerHTML = anillo() + 'Guardando';
          r.then(function (seguir) { if (seguir !== false) cerrar(); else { x.disabled = false; x.innerHTML = txt; } }, function (e) { console.error(e); x.disabled = false; x.innerHTML = txt; aviso(e.message || 'No se pudo guardar.'); });
        } else if (r !== false) cerrar();
      });
      cont.appendChild(x);
    });
    v.addEventListener('click', function (e) { if (e.target === v) cerrar(); });
    document.addEventListener('keydown', tecla);
    document.body.appendChild(v);
    var f = v.querySelector('input,select,textarea'); if (f) f.focus();
    return v;
  }
  function campo(id, et, valor, tipo, extra) {
    return '<div class="fila"><label for="' + id + '">' + esc(et) + '</label><input id="' + id + '" type="' + (tipo || 'text') + '" value="' + esc(valor == null ? '' : valor) + '"' + (extra || '') + '></div>';
  }
  function selector(id, et, opciones, valor) {
    return '<div class="fila"><label for="' + id + '">' + esc(et) + '</label><select id="' + id + '">' + opciones.map(function (o) {
      var v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o;
      return '<option value="' + esc(v) + '"' + (String(v) === String(valor) ? ' selected' : '') + '>' + esc(t) + '</option>';
    }).join('') + '</select></div>';
  }
  function val(v, id) { var e = v.querySelector('#' + id); return e ? e.value.trim() : ''; }
  function confirmar(titulo, texto, si, fn) { ventana(titulo, '<p>' + esc(texto) + '</p>', [{ t: 'Cancelar' }, { t: si, clase: 'peligro', fn: fn }]); }

  /* ══════════ inicio de sesión ══════════ */
  function pintarLogin(error, correo) {
    var fotos = ['arquimedes-balanza', 'euclides-compas', 'pitagoras-tablet'], f = fotos[Math.floor(Math.random() * fotos.length)];
    raiz.innerHTML = '<main class="login"><section class="login-caja"><form class="login-form" id="fmLogin" novalidate>' +
      '<img class="logo" src="marca/logos/nummeros-logotipo-horizontal-principal.svg" alt="NUMMEROS">' +
      '<h1>Conciliaciones</h1><p class="muted">CPO de Yango, pagos a repartidores y rendición de costos fijos de MTG. Entra con tu usuario del Panel.</p>' +
      '<div class="fila"><label for="lgCorreo">Correo</label><input id="lgCorreo" type="email" autocomplete="username" value="' + esc(correo || leerLocal('conci_correo') || '') + '" required></div>' +
      '<div class="fila"><label for="lgClave">Contraseña</label><input id="lgClave" type="password" autocomplete="current-password" required></div>' +
      '<button class="btn ancho" type="submit" id="btnEntrar">Entrar</button>' +
      '<p class="login-err" id="loginErr" role="alert">' + esc(error || '') + '</p>' +
      '<p class="muted" style="font-size:13px">¿Olvidaste tu contraseña? Pide que la restablezcan en <a href="' + esc(C.panelUrl) + '" target="_blank" rel="noopener">Panel → Usuarios</a>.</p>' +
      '<span class="ver">v' + esc(C.version) + '</span></form></section>' +
      '<section class="login-foto" style="background-image:linear-gradient(140deg,rgba(11,43,38,.82),rgba(35,83,71,.66)),url(marca/clasicos/' + f + '.jpg)">' +
      '<div class="marca-n"><img src="marca/logos/nummeros-isotipo-blanco.svg" alt=""></div><div class="tag">CONCILIACIONES · Rendiciones de MTG · by CONTAX</div></section></main>';
    document.getElementById('fmLogin').addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = document.getElementById('btnEntrar'), err = document.getElementById('loginErr');
      var co = document.getElementById('lgCorreo').value.trim().toLowerCase(), cl = document.getElementById('lgClave').value;
      if (!co || !cl) { err.textContent = 'Escribe tu correo y tu contraseña.'; return; }
      guardarLocal('conci_correo', co);
      btn.disabled = true; btn.innerHTML = anillo() + 'Entrando…'; err.textContent = '';
      D.entrar(co, cl, function (t) { btn.innerHTML = anillo() + esc(t); }).then(arrancarApp, function (e) {
        console.error(e); pintarLogin(traducir(e), co);
      });
    });
    var fo = document.getElementById(document.getElementById('lgCorreo').value ? 'lgClave' : 'lgCorreo'); if (fo) fo.focus();
  }
  function traducir(e) {
    var c = (e && e.code) || '', m = (e && e.message) || '';
    if (/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c)) return 'Correo o contraseña incorrectos (son los mismos del Panel).';
    if (/too-many-requests/.test(c)) return 'Demasiados intentos. Espera unos minutos.';
    if (/network-request-failed/.test(c)) return 'Sin conexión. Revisa tu internet.';
    return m ? m.replace(/^Firebase:\s*/, '') : 'No se pudo entrar. Intenta de nuevo.';
  }

  /* ══════════ armazón ══════════ */
  var PAGINAS = [
    { id: 'tablero', t: 'Tablero', ic: 'tablero' },
    { grupo: 'Yango → MTG (semanal)' },
    { id: 'cpo', t: 'CPO semanal', ic: 'cpo' },
    { id: 'repartidores', t: 'Pagos a repartidores', ic: 'repartidores' },
    { grupo: 'Costos fijos (mensual)' },
    { id: 'rendicion', t: 'Rendición mensual', ic: 'rendicion' },
    { id: 'ingresos', t: 'Abonos de Yango', ic: 'ingresos' },
    { id: 'egresos', t: 'Pagos y gastos', ic: 'egresos' },
    { id: 'plantilla', t: 'Plantilla de costos', ic: 'plantilla' },
    { grupo: 'Sistema' },
    { id: 'ajustes', t: 'Ajustes', ic: 'ajustes' },
    { id: 'bitacora', t: 'Bitácora', ic: 'bitacora' }
  ];
  function aplicarTema() { document.documentElement.setAttribute('data-theme', S.oscuro ? 'oscuro' : 'claro'); }
  function arrancarApp() {
    aplicarTema();
    raiz.innerHTML = '<div class="app" id="app"><nav class="menu" id="menu" aria-label="Menú principal"></nav><div class="cuerpo">' +
      '<header class="cab"><button class="icono-btn solo-movil" data-accion="menu" aria-label="Abrir menú">' + ic('menu') + '</button><h1 id="cabTit"></h1>' +
      '<div class="cab-r"><button class="icono-btn" data-accion="recargar" title="Volver a leer los datos" aria-label="Actualizar datos">' + ic('recargar') + '</button>' +
      '<button class="icono-btn" data-accion="tema" title="Modo claro u oscuro" aria-label="Cambiar modo claro u oscuro">' + ic(S.oscuro ? 'sol' : 'luna') + '</button></div></header>' +
      '<div id="banda"></div><main class="contenido" id="pag"></main></div></div>';
    var m = document.getElementById('menu');
    m.innerHTML = '<img class="logo" src="marca/logos/nummeros-logotipo-horizontal-blanco.svg" alt="NUMMEROS"><div class="sist">CONCILIACIONES</div>' +
      PAGINAS.map(function (p) { return p.grupo ? '<div class="grupo">' + esc(p.grupo) + '</div>' : '<a href="#' + p.id + '" data-pag="' + p.id + '">' + ic(p.ic) + esc(p.t) + '</a>'; }).join('') +
      '<div class="pie"><span>' + esc(D.usuario.nombre) + '<br><small>' + esc(D.usuario.rol) + (D.demo ? ' · demostración' : '') + '</small></span>' +
      '<button class="btn sec chico" data-accion="salir">' + ic('salir') + 'Cerrar sesión</button><span class="ver">v' + esc(C.version) + '</span></div>';
    raiz.addEventListener('click', function (e) {
      var b = e.target.closest('[data-accion]'); if (!b) return;
      var a = b.getAttribute('data-accion');
      if (a === 'tema') { S.oscuro = !S.oscuro; guardarLocal('conci_oscuro', S.oscuro ? '1' : '0'); aplicarTema(); b.innerHTML = ic(S.oscuro ? 'sol' : 'luna'); }
      if (a === 'salir') D.salir();
      if (a === 'recargar') { S.cache = {}; ir(); }
      if (a === 'menu') document.getElementById('app').classList.toggle('menu-abierto');
    });
    m.addEventListener('click', function (e) { if (e.target.closest('a')) document.getElementById('app').classList.remove('menu-abierto'); });
    window.addEventListener('hashchange', ir);
    var b = document.getElementById('banda');
    if (D.demo) b.innerHTML = '<div class="contenido" style="padding-bottom:0"><div class="banda"><b>Modo demostración.</b> Los datos son de ejemplo y no se guardan en ningún lado.</div></div>';
    else if (!D.conBase) b.innerHTML = '<div class="contenido" style="padding-bottom:0"><div class="banda aviso"><b>Solo lectura.</b> ' + esc(D.motivoSinBase) + '</div></div>';
    D.cargarConfig().then(ir);
  }

  function ir() {
    var id = (location.hash || '#tablero').slice(1);
    if (!PAGINAS.some(function (p) { return p.id === id; })) id = 'tablero';
    S.pagina = id;
    document.querySelectorAll('.menu a').forEach(function (a) { a.classList.toggle('activo', a.getAttribute('data-pag') === id); });
    var p = PAGINAS.filter(function (x) { return x.id === id; })[0];
    document.getElementById('cabTit').textContent = p.t;
    document.title = p.t + ' · CONCILIACIONES';
    var pag = document.getElementById('pag');
    pag.innerHTML = cargando('');
    var fn = VISTAS[id];
    Promise.resolve().then(function () { return fn(pag); }).catch(function (e) {
      console.error(e); pag.innerHTML = vacio('No se pudieron traer los datos', (e && e.message) || 'Revisa tu conexión y tus permisos.');
    });
  }

  /* ══════════ lectura con memoria (se limpia con ⟳ o al guardar) ══════════ */
  function traer(col) {
    if (!S.cache[col]) S.cache[col] = D.listar(col);
    return S.cache[col];
  }
  function olvidar() { for (var i = 0; i < arguments.length; i++) delete S.cache[arguments[i]]; }

  /* ══════════ CPO: cálculo de filas ══════════ */
  function filasCpo(docs) {
    var lista = docs.slice().sort(function (a, b) { return (a.anio * 100 + a.semana) - (b.anio * 100 + b.semana); });
    var saldos = {};   // saldo acumulado por empresa
    return lista.map(function (d) {
      var c = D.calcularCpo(Number(d.cpo) || 0, D.config);
      var recibido = D.r2((d.abonos || []).reduce(function (s, a) { return s + (Number(a.monto) || 0); }, 0));
      var dif = recibido ? D.r2(recibido - c.total) : 0;
      var emp = d.empresa || 'SRL', saldo = saldos[emp] = D.r2((saldos[emp] || 0) + dif);
      var est = !recibido ? 'sin' : (Math.abs(dif) < 1 ? 'ok' : (dif < 0 ? 'falta' : 'sobra'));
      return { d: d, c: c, recibido: recibido, dif: dif, saldo: saldo, est: est, fechaAbono: (d.abonos || []).map(function (a) { return a.fecha; }).sort().pop() || '' };
    });
  }
  var EST_CPO = { ok: ['Cuadra', 'ok'], falta: ['Falta dinero', 'mal'], sobra: ['Llegó de más', 'aviso'], sin: ['Sin abono', ''] };
  function aniosDe(docs, campoAnio) {
    var a = {}; docs.forEach(function (d) { var x = campoAnio(d); if (x) a[x] = 1; });
    var hoy = new Date().getFullYear(); a[hoy] = 1;
    return Object.keys(a).map(Number).sort(function (x, y) { return y - x; });
  }

  /* ══════════ Costos fijos: rendición por mes ══════════ */
  function rendicionMeses(ingresos, egresos, anio) {
    var M = {};
    function mes(k) { return M[k] || (M[k] = { mes: k, recibido: 0, presupuesto: 0, pagado: 0, fijo: 0, variable: 0, extraordinario: 0, pendiente: 0, nIng: 0 }); }
    ingresos.forEach(function (i) { var k = i.mes || D.mesDe(i.fecha); if (!k) return; var m = mes(k); m.recibido += Number(i.monto) || 0; m.nIng++; });
    egresos.forEach(function (e) {
      var k = e.mes || D.mesDe(e.fecha); if (!k) return; var m = mes(k), v = Number(e.monto) || 0;
      m.presupuesto += v;
      if (e.estado === 'pagado') { m.pagado += v; m[e.clasif || 'fijo'] = (m[e.clasif || 'fijo'] || 0) + v; } else m.pendiente += v;
    });
    var saldo = 0;
    return Object.keys(M).sort().map(function (k) {
      var m = M[k];
      ['recibido', 'presupuesto', 'pagado', 'fijo', 'variable', 'extraordinario', 'pendiente'].forEach(function (c) { m[c] = D.r2(m[c]); });
      m.saldoMes = D.r2(m.recibido - m.pagado);
      saldo = D.r2(saldo + m.saldoMes); m.saldo = saldo;
      return m;
    }).filter(function (m) { return !anio || m.mes.slice(0, 4) === String(anio); });
  }

  /* ══════════ VISTAS ══════════ */
  var VISTAS = {};

  /* ── Tablero ── */
  VISTAS.tablero = function (pag) {
    return Promise.all([traer('cpo'), traer('cfIngresos'), traer('cfEgresos')]).then(function (r) {
      var anio = new Date().getFullYear();
      var cpo = filasCpo(r[0]).filter(function (f) { return f.d.anio === anio; });
      var esperado = 0, recibido = 0, sinAbono = 0, conDif = 0, aRep = 0;
      cpo.forEach(function (f) { if (f.recibido) { esperado += f.c.total; recibido += f.recibido; } else sinAbono++; if (f.est === 'falta' || f.est === 'sobra') conDif++; aRep += f.c.cpo; });
      var difCpo = D.r2(recibido - esperado);
      var meses = rendicionMeses(r[1], r[2], anio), mesAct = meses[meses.length - 1];
      var totRec = 0, totPag = 0; meses.forEach(function (m) { totRec += m.recibido; totPag += m.pagado; });
      var saldoCf = D.r2(totRec - totPag);
      var ult = cpo.slice(-12);
      var maxAbs = Math.max.apply(null, ult.map(function (f) { return Math.abs(f.dif); }).concat([1]));
      pag.innerHTML =
        '<div class="kpis">' +
        kpi('CPO ' + anio + ' · diferencia acumulada', bs(difCpo), cpo.length + ' semanas · ' + conDif + ' con diferencia', Math.abs(difCpo) < 1 ? 'bien' : 'mal') +
        kpi('Semanas sin abono registrado', String(sinAbono), 'Registra el depósito de Yango en CPO semanal', sinAbono ? '' : 'bien') +
        kpi('Pago a repartidores ' + anio, bs(aRep), 'Según las planillas de CONTROL') +
        kpi('Costos fijos ' + anio + ' · saldo', bs(saldoCf), 'Recibido ' + bs(totRec) + ' · gastado ' + bs(totPag), saldoCf < 0 ? 'mal' : 'bien') +
        '</div><div class="dos">' +
        '<section class="tarjeta"><h2>Diferencia del CPO por semana</h2><p class="sub">Lo que llegó menos lo que Yango debía depositar (últimas 12 semanas con datos). Rojo = faltó dinero.</p>' +
        (ult.length ? '<div class="graf">' + ult.map(function (f) {
          var h = Math.max(2, Math.round(Math.abs(f.dif) / maxAbs * 130));
          return '<div class="col" title="Semana ' + f.d.semana + ': ' + esc(bs(f.dif)) + '"><div class="bar' + (f.dif < 0 ? ' neg' : '') + '" style="height:' + h + 'px"></div><span class="lbl">S' + f.d.semana + '</span></div>';
        }).join('') + '</div>' : vacio('Todavía no hay semanas', 'Ve a CPO semanal y trae las semanas desde CONTROL.')) +
        '<p style="margin-top:12px"><a class="btn sec chico" href="#cpo">Ver CPO semanal</a></p></section>' +
        '<section class="tarjeta"><h2>Costos fijos · ' + (mesAct ? esc(D.nombreMes(mesAct.mes)) : 'este mes') + '</h2><p class="sub">Lo que mandó Yango contra lo que se pagó.</p>' +
        (mesAct ? '<div class="tabla"><table><tbody>' +
          '<tr><td>Recibido de Yango</td>' + celdaN(mesAct.recibido) + '</tr>' +
          '<tr><td>Pagado</td>' + celdaN(mesAct.pagado) + '</tr>' +
          '<tr><td>Por pagar (presupuestado)</td>' + celdaN(mesAct.pendiente) + '</tr>' +
          '<tr><td>Gastos extraordinarios</td>' + celdaN(mesAct.extraordinario) + '</tr>' +
          '<tr class="total"><td>Saldo del mes</td>' + celdaN(mesAct.saldoMes, true) + '</tr>' +
          '<tr class="total"><td>Saldo acumulado</td>' + celdaN(mesAct.saldo, true) + '</tr></tbody></table></div>' : vacio('Sin movimientos', 'Registra los abonos y pagos del mes.')) +
        '<p style="margin-top:12px"><a class="btn sec chico" href="#rendicion">Ver rendición mensual</a></p></section></div>';
    });
  };
  function kpi(et, v, d, cl) { return '<div class="kpi ' + (cl || '') + '"><div class="et">' + esc(et) + '</div><div class="v">' + esc(v) + '</div><div class="d">' + esc(d || '') + '</div></div>'; }

  /* ── CPO semanal ── */
  VISTAS.cpo = function (pag) {
    return traer('cpo').then(function (docs) {
      var anios = aniosDe(docs, function (d) { return d.anio; });
      if (!S.anio || anios.indexOf(S.anio) < 0) S.anio = anios[0];
      S.empresa = S.empresa || '';
      var filas = filasCpo(docs).filter(function (f) { return f.d.anio === S.anio && (!S.empresa || f.d.empresa === S.empresa); });
      var t = { cpo: 0, com: 0, iva: 0, total: 0, rec: 0, dif: 0 };
      filas.forEach(function (f) { t.cpo += f.c.cpo; t.com += f.c.comision; t.iva += f.c.iva; t.total += f.c.total; t.rec += f.recibido; t.dif += f.dif; });
      pag.innerHTML =
        '<div class="banda">Cada semana Yango deposita a MTG: <b>pago a repartidores (CPO)</b> + <b>comisión de MTG (' + esc(D.config.comision) + ' %)</b> + <b>IVA (' + esc(D.config.iva) + ' %)</b>. ' +
        'El CPO se trae de CONTROL; tú registras el depósito que llegó al banco y el sistema calcula la diferencia.</div>' +
        '<div class="barra-h"><select id="fAnio" aria-label="Gestión">' + anios.map(function (a) { return '<option' + (a === S.anio ? ' selected' : '') + '>' + a + '</option>'; }).join('') + '</select>' +
        '<select id="fEmp" aria-label="Empresa"><option value="">Todas las empresas</option>' + D.config.empresas.map(function (e) { return '<option' + (e === S.empresa ? ' selected' : '') + '>' + esc(e) + '</option>'; }).join('') + '</select>' +
        '<span class="esp"></span>' +
        (D.puedeEditar() ? '<button class="btn" id="bTraer">' + ic('traer') + 'Traer semanas de CONTROL</button><button class="btn sec" id="bNueva">' + ic('mas') + 'Semana a mano</button>' : '') +
        '<button class="btn sec" id="bXls">' + ic('excel') + 'Excel</button></div>' +
        '<div class="tabla">' + (filas.length ? '<table><thead><tr><th>Semana</th><th>Rango</th><th>Empresa</th><th class="n">CPO (repartidores)</th><th class="n">Comisión</th><th class="n">IVA</th><th class="n">Yango debe depositar</th><th class="n">Llegó al banco</th><th>Fecha abono</th><th class="n">Diferencia</th><th class="n">Saldo acumulado</th><th>Estado</th><th>Fuente</th></tr></thead><tbody>' +
          filas.map(function (f) {
            var e = EST_CPO[f.est];
            return '<tr class="clic" data-id="' + esc(f.d._id) + '"><td><b>Sem ' + f.d.semana + '</b></td><td>' + esc(D.rango(f.d.anio, f.d.semana)) + '</td><td>' + esc(f.d.empresa || '') + '</td>' +
              celdaN(f.c.cpo) + celdaN(f.c.comision) + celdaN(f.c.iva) + celdaN(f.c.total) + celdaN(f.recibido) + '<td>' + esc(fechaCorta(f.fechaAbono)) + '</td>' +
              celdaN(f.dif, true) + celdaN(f.saldo, true) + '<td>' + chip(e[0], e[1]) + '</td><td>' + (f.d.fuente === 'manual' ? chip('A mano') : f.d.fuente === 'hoja' ? chip('Hoja') : chip('CONTROL', 'ok')) + '</td></tr>';
          }).join('') +
          '<tr class="total"><td colspan="3">Total ' + S.anio + '</td>' + celdaN(t.cpo) + celdaN(t.com) + celdaN(t.iva) + celdaN(t.total) + celdaN(t.rec) + '<td></td>' + celdaN(t.dif, true) + '<td colspan="3"></td></tr>' +
          '</tbody></table>' : vacio('No hay semanas en ' + S.anio, 'Toca «Traer semanas de CONTROL» para cargar el pago a repartidores de cada semana.')) + '</div>' +
        '<p class="muted" style="font-size:13px">Toca una semana para registrar el depósito de Yango, corregir el CPO o agregar una nota. La diferencia solo se calcula cuando hay depósito registrado.</p>';
      pag.querySelector('#fAnio').onchange = function () { S.anio = Number(this.value); ir(); };
      pag.querySelector('#fEmp').onchange = function () { S.empresa = this.value; ir(); };
      pag.querySelectorAll('tr[data-id]').forEach(function (tr) { tr.onclick = function () { editarCpo(docs.filter(function (d) { return d._id === tr.getAttribute('data-id'); })[0]); }; });
      var bt = pag.querySelector('#bTraer'); if (bt) bt.onclick = traerSemanas;
      var bn = pag.querySelector('#bNueva'); if (bn) bn.onclick = function () { editarCpo(null); };
      pag.querySelector('#bXls').onclick = function () {
        excel('CPO-' + S.anio, [{ nombre: 'CPO ' + S.anio, filas: [['Semana', 'Rango', 'Empresa', 'CPO', 'Comisión', 'IVA', 'Yango debe depositar', 'Llegó al banco', 'Fecha abono', 'Diferencia', 'Saldo acumulado', 'Estado', 'Nota']].concat(
          filas.map(function (f) { return ['Sem ' + f.d.semana, D.rango(f.d.anio, f.d.semana), f.d.empresa || '', f.c.cpo, f.c.comision, f.c.iva, f.c.total, f.recibido, fechaCorta(f.fechaAbono), f.dif, f.saldo, EST_CPO[f.est][0], f.d.nota || '']; }),
          [['TOTAL', '', '', D.r2(t.cpo), D.r2(t.com), D.r2(t.iva), D.r2(t.total), D.r2(t.rec), '', D.r2(t.dif), '', '', '']]) }]);
      };
    });
  };

  function traerSemanas() {
    D.ultimaSemanaControl().then(function (u) {
      u = u || D.semanaDe(new Date());
      var v = ventana('Traer semanas de CONTROL',
        '<p class="muted" style="margin-bottom:12px">Se suma el «Importe total» de las 3 planillas (Santa Cruz, Cochabamba y La Paz) que CONTROL importó para cada semana. Los depósitos y notas que ya registraste no se tocan. La última semana en CONTROL es la <b>' + u.semana + ' de ' + u.anio + '</b>.</p>' +
        '<div class="rejilla">' + campo('tAnio', 'Gestión', u.anio, 'number') + campo('tDesde', 'Desde la semana', Math.max(1, u.semana - 3), 'number', ' min="1" max="53"') + campo('tHasta', 'Hasta la semana', u.semana, 'number', ' min="1" max="53"') +
        selector('tEmp', 'Empresa que factura', D.config.empresas, D.config.empresas[0]) + '</div><div id="tProg" style="margin-top:12px"></div>',
        [{ t: 'Cancelar' }, { t: 'Traer', fn: function (v) {
          var anio = Number(val(v, 'tAnio')), de = Number(val(v, 'tDesde')), a = Number(val(v, 'tHasta')), emp = val(v, 'tEmp');
          if (!anio || !de || !a || de > a || a - de > 25) { aviso('Revisa las semanas (máximo 26 de una vez).'); return false; }
          var prog = v.querySelector('#tProg'), hechas = 0, vaciasN = 0, sems = [];
          for (var s = de; s <= a; s++) sems.push(s);
          return traer('cpo').then(function (docs) {
            var porId = {}; docs.forEach(function (d) { porId[d._id] = d; });
            return sems.reduce(function (p, s) {
              return p.then(function () {
                prog.innerHTML = '<div class="nm-barra"></div><p class="muted" style="margin-top:6px">Semana ' + s + '…</p>';
                return D.semanaControl(anio, s).then(function (res) {
                  if (!res.repartidores) { vaciasN++; return; }
                  var id = D.idCpo(anio, s, emp), ya = porId[id] || {};
                  var datos = { anio: anio, semana: s, orden: anio * 100 + s, control: res, traidoEn: D.hoyISO() };
                  if (ya.fuente !== 'manual' && ya.fuente !== 'hoja') { datos.cpo = res.total; datos.fuente = 'control'; }
                  if (!ya.empresa) datos.empresa = emp;
                  if (!ya.abonos) datos.abonos = [];
                  hechas++;
                  return D.guardar('cpo', id, datos, 'Trajo de CONTROL la semana ' + s + '/' + anio + ' · ' + bs(res.total));
                });
              });
            }, Promise.resolve());
          }).then(function () {
            olvidar('cpo'); S.anio = anio; ir();
            aviso(hechas + ' semana(s) traídas' + (vaciasN ? ' · ' + vaciasN + ' sin datos en CONTROL' : ''));
          });
        } }]);
      return v;
    }, function (e) { console.error(e); aviso('No se pudo leer CONTROL: ' + (e.message || 'revisa tus permisos.')); });
  }

  function editarCpo(d) {
    var nuevo = !d, puede = D.puedeEditar();
    d = d || { anio: S.anio || new Date().getFullYear(), semana: '', empresa: D.config.empresas[0], cpo: 0, abonos: [], fuente: 'manual' };
    var abonos = (d.abonos || []).slice();
    var r = d.control;
    var info = r ? '<div class="tabla" style="margin-bottom:12px"><table><tbody>' +
      '<tr><td>Repartidores en la planilla</td><td class="n">' + r.repartidores + '</td></tr>' +
      '<tr><td>Importe total (CONTROL)</td>' + celdaN(r.total) + '</tr>' +
      Object.keys(r.porCiudad || {}).map(function (k) { return '<tr><td>· ' + esc(k) + ' (' + r.porCiudad[k].n + ')</td>' + celdaN(r.porCiudad[k].total) + '</tr>'; }).join('') +
      '<tr><td>Traído el</td><td class="n">' + esc(fechaCorta(d.traidoEn)) + '</td></tr></tbody></table></div>' : '';
    function pintarAbonos(v) {
      var tot = abonos.reduce(function (s, a) { return s + (Number(a.monto) || 0); }, 0);
      v.querySelector('#cAbonos').innerHTML = abonos.length ? '<div class="tabla"><table><thead><tr><th>Fecha</th><th class="n">Monto</th><th>Código banco</th><th></th></tr></thead><tbody>' +
        abonos.map(function (a, i) { return '<tr><td>' + esc(fechaCorta(a.fecha)) + '</td>' + celdaN(a.monto) + '<td>' + esc(a.codigo || '') + '</td><td>' + (puede ? '<button class="btn sec chico" data-q="' + i + '">Quitar</button>' : '') + '</td></tr>'; }).join('') +
        '<tr class="total"><td>Total</td>' + celdaN(tot) + '<td colspan="2"></td></tr></tbody></table></div>' : '<p class="muted">Sin depósitos registrados.</p>';
      v.querySelectorAll('[data-q]').forEach(function (b) { b.onclick = function () { abonos.splice(Number(b.getAttribute('data-q')), 1); pintarAbonos(v); }; });
    }
    var v = ventana(nuevo ? 'Semana a mano' : 'Semana ' + d.semana + ' · ' + d.anio,
      info +
      '<div class="rejilla">' + campo('eAnio', 'Gestión', d.anio, 'number', nuevo ? '' : ' disabled') + campo('eSem', 'Semana', d.semana, 'number', (nuevo ? '' : ' disabled') + ' min="1" max="53"') +
      selector('eEmp', 'Empresa', D.config.empresas, d.empresa) + campo('eCpo', 'CPO · pago a repartidores (Bs)', num(d.cpo), 'text', ' inputmode="decimal"') + '</div>' +
      (r ? '<label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-size:14px"><input type="checkbox" id="eMan" style="width:auto"' + (d.fuente === 'manual' ? ' checked' : '') + '> Usar el monto escrito aquí (no el de CONTROL) aunque vuelva a traer la semana</label>' : '') +
      '<div id="eCalc" class="banda" style="margin-top:12px"></div>' +
      '<h3 style="margin:18px 0 8px">Depósitos de Yango para esta semana</h3><div id="cAbonos"></div>' +
      (puede ? '<div class="rejilla" style="margin-top:10px;align-items:end">' + campo('aFecha', 'Fecha', D.hoyISO(), 'date') + campo('aMonto', 'Monto (Bs)', '', 'text', ' inputmode="decimal"') + campo('aCod', 'Código banco', '') +
        '<button class="btn sec" type="button" id="aMas">' + ic('mas') + 'Agregar</button></div>' : '') +
      '<div class="fila" style="margin-top:12px"><label for="eNota">Nota</label><textarea id="eNota">' + esc(d.nota || '') + '</textarea></div>',
      puede ? [nuevo ? null : { t: 'Borrar semana', clase: 'peligro', fn: function () { confirmar('Borrar la semana ' + d.semana, 'Se borra la semana con sus depósitos registrados. No se puede deshacer.', 'Borrar', function () { return D.borrar('cpo', d._id, 'Borró la semana ' + d._id).then(function () { olvidar('cpo'); ir(); }); }); } },
        { t: 'Cancelar' }, { t: 'Guardar', fn: function (v) {
          var anio = Number(val(v, 'eAnio')), sem = Number(val(v, 'eSem'));
          if (!anio || !sem || sem > 53) { aviso('Escribe la gestión y la semana.'); return false; }
          var man = v.querySelector('#eMan'), cpo = leerMonto(val(v, 'eCpo'));
          var datos = { anio: anio, semana: sem, orden: anio * 100 + sem, empresa: val(v, 'eEmp'), cpo: cpo, abonos: abonos, nota: val(v, 'eNota'),
            fuente: d.fuente === 'hoja' && Math.abs(cpo - (Number(d.cpo) || 0)) < 0.009 ? 'hoja' : ((!r || (man && man.checked) || (r && Math.abs(cpo - r.total) > 0.009)) ? 'manual' : 'control') };
          return D.guardar('cpo', nuevo ? D.idCpo(anio, sem, datos.empresa) : d._id, datos, 'Actualizó la semana ' + sem + '/' + anio + ' · depósitos ' + bs(abonos.reduce(function (s, a) { return s + a.monto; }, 0))).then(function () { olvidar('cpo'); ir(); });
        } }].filter(Boolean) : [{ t: 'Cerrar' }]);
    function calc() {
      var c = D.calcularCpo(leerMonto(val(v, 'eCpo')), D.config);
      v.querySelector('#eCalc').innerHTML = 'CPO ' + esc(bs(c.cpo)) + ' + comisión ' + esc(bs(c.comision)) + ' + IVA ' + esc(bs(c.iva)) + ' = <b>Yango debe depositar ' + esc(bs(c.total)) + '</b>';
    }
    v.querySelector('#eCpo').addEventListener('input', calc); calc(); pintarAbonos(v);
    if (!puede) v.querySelectorAll('input,select,textarea').forEach(function (x) { x.disabled = true; });
    var am = v.querySelector('#aMas');
    if (am) am.onclick = function () {
      var m = leerMonto(val(v, 'aMonto')), f = val(v, 'aFecha');
      if (!m || !f) { aviso('Escribe la fecha y el monto del depósito.'); return; }
      abonos.push({ fecha: f, monto: m, codigo: val(v, 'aCod') }); v.querySelector('#aMonto').value = ''; v.querySelector('#aCod').value = ''; pintarAbonos(v);
    };
  }

  /* ── Pagos a repartidores (rendición, desde CONTROL) ── */
  VISTAS.repartidores = function (pag) {
    return traer('cpo').then(function (docs) {
      var anios = aniosDe(docs, function (d) { return d.anio; });
      if (!S.anio || anios.indexOf(S.anio) < 0) S.anio = anios[0];
      var filas = docs.filter(function (d) { return d.anio === S.anio && d.control; }).sort(function (a, b) { return a.semana - b.semana; });
      var t = { n: 0, total: 0, pagado: 0, enPl: 0, pend: 0, ret: 0, noHab: 0, reb: 0 };
      filas.forEach(function (d) { var r = d.control; t.n += r.repartidores; t.total += r.total; t.pagado += r.pagado; t.enPl += r.enPlanilla; t.pend += r.pendiente; t.ret += r.retenido; t.noHab += r.noHabilitados; t.reb += r.rebotados; });
      pag.innerHTML =
        '<div class="banda">Rendición de lo que MTG pagó a los repartidores con el dinero del CPO, según CONTROL. <b>Pendiente</b> = todavía no se pagó (falta factura u otro motivo); <b>retenido</b> = pendiente marcado como retenido; <b>no habilitados</b> = Bs 0 por no cumplir las horas. ' +
        'Los datos son una foto del día en que se trajo cada semana: vuelve a traerlas en CPO semanal para actualizarlos.</div>' +
        '<div class="kpis">' + kpi('Planilla total ' + S.anio, bs(t.total), filas.length + ' semanas') + kpi('Pagado', bs(t.pagado), t.total ? Math.round(t.pagado / t.total * 100) + ' % del total' : '', 'bien') +
        kpi('Enviado a pagar', bs(t.enPl), 'En planilla del banco, sin confirmar') + kpi('Pendiente de pago', bs(t.pend), 'Retenido: ' + bs(t.ret), t.pend ? 'mal' : 'bien') + '</div>' +
        '<div class="barra-h"><select id="fAnio" aria-label="Gestión">' + anios.map(function (a) { return '<option' + (a === S.anio ? ' selected' : '') + '>' + a + '</option>'; }).join('') + '</select><span class="esp"></span>' +
        '<button class="btn sec" id="bVivo">Consultar una semana en vivo</button><button class="btn sec" id="bXls">' + ic('excel') + 'Excel</button></div>' +
        '<div class="tabla">' + (filas.length ? '<table><thead><tr><th>Semana</th><th class="n">Repartidores</th><th class="n">Planilla total</th><th class="n">Pagado</th><th class="n">Enviado a pagar</th><th class="n">Pendiente</th><th class="n">Retenido</th><th class="n">No habilitados</th><th class="n">Rebotes</th><th class="n">% pagado</th><th>Traído el</th></tr></thead><tbody>' +
          filas.map(function (d) {
            var r = d.control;
            return '<tr><td><b>Sem ' + d.semana + '</b></td><td class="n">' + r.repartidores + '</td>' + celdaN(r.total) + celdaN(r.pagado) + celdaN(r.enPlanilla) + celdaN(r.pendiente) + celdaN(r.retenido) +
              '<td class="n">' + r.noHabilitados + '</td><td class="n">' + r.rebotados + '</td><td class="n">' + (r.total ? Math.round(r.pagado / r.total * 100) : 0) + ' %</td><td>' + esc(fechaCorta(d.traidoEn)) + '</td></tr>';
          }).join('') +
          '<tr class="total"><td>Total</td><td class="n">' + t.n + '</td>' + celdaN(t.total) + celdaN(t.pagado) + celdaN(t.enPl) + celdaN(t.pend) + celdaN(t.ret) + '<td class="n">' + t.noHab + '</td><td class="n">' + t.reb + '</td><td class="n">' + (t.total ? Math.round(t.pagado / t.total * 100) : 0) + ' %</td><td></td></tr>' +
          '</tbody></table>' : vacio('Sin semanas de CONTROL en ' + S.anio, 'Trae las semanas desde CPO semanal.')) + '</div>' +
        '<section class="tarjeta"><h2>Planillas del banco generadas en CONTROL</h2><p class="sub">Las últimas 60, para cruzar con el extracto de MTG.</p><div id="plan">' + cargando('') + '</div></section>';
      pag.querySelector('#fAnio').onchange = function () { S.anio = Number(this.value); ir(); };
      pag.querySelector('#bVivo').onclick = consultarVivo;
      pag.querySelector('#bXls').onclick = function () {
        excel('Pagos-repartidores-' + S.anio, [{ nombre: 'Pagos ' + S.anio, filas: [['Semana', 'Rango', 'Repartidores', 'Planilla total', 'Pagado', 'Enviado a pagar', 'Pendiente', 'Retenido', 'No habilitados', 'Rebotes', 'Traído el']].concat(
          filas.map(function (d) { var r = d.control; return ['Sem ' + d.semana, D.rango(d.anio, d.semana), r.repartidores, r.total, r.pagado, r.enPlanilla, r.pendiente, r.retenido, r.noHabilitados, r.rebotados, fechaCorta(d.traidoEn)]; })) }]);
      };
      D.planillasControl().then(function (ps) {
        var el = pag.querySelector('#plan'); if (!el) return;
        el.innerHTML = ps.length ? '<div class="tabla"><table><thead><tr><th>Fecha</th><th>Semana</th><th>Archivo</th><th class="n">Pagos</th><th class="n">Total</th><th class="n">Retenidos</th><th>Estado</th></tr></thead><tbody>' +
          ps.map(function (p) { return '<tr><td>' + esc(fechaCorta(p.fecha)) + '</td><td>' + esc(p.semanaPrincipal || '') + '</td><td>' + esc(p.archivo || '') + '</td><td class="n">' + (p.cantidad || 0) + '</td>' + celdaN(p.total) + '<td class="n">' + (p.retenidos || 0) + '</td><td>' + chip(p.estado || '', p.estado === 'pagada' ? 'ok' : (p.estado === 'anulada' ? 'mal' : '')) + '</td></tr>'; }).join('') +
          '</tbody></table></div>' : vacio('Sin planillas', '');
      }, function (e) { var el = pag.querySelector('#plan'); if (el) el.innerHTML = vacio('No se pudieron leer las planillas de CONTROL', e.message || ''); });
    });
  };
  function consultarVivo() {
    D.ultimaSemanaControl().then(function (u) {
      u = u || D.semanaDe(new Date());
      ventana('Consultar una semana en CONTROL', '<div class="rejilla">' + campo('vAnio', 'Gestión', u.anio, 'number') + campo('vSem', 'Semana', u.semana, 'number') + '</div><div id="vRes" style="margin-top:12px"></div>',
        [{ t: 'Cerrar' }, { t: 'Consultar', fn: function (v) {
          var a = Number(val(v, 'vAnio')), s = Number(val(v, 'vSem')), out = v.querySelector('#vRes');
          out.innerHTML = '<div class="nm-barra"></div>';
          return D.semanaControl(a, s).then(function (r) {
            out.innerHTML = r.repartidores ? '<div class="tabla"><table><tbody>' +
              [['Repartidores', r.repartidores, 1], ['Planilla total', r.total], ['Pagado (' + r.nPagados + ')', r.pagado], ['Enviado a pagar', r.enPlanilla], ['Pendiente (' + r.nPendientes + ')', r.pendiente], ['Retenido', r.retenido], ['No habilitados', r.noHabilitados, 1], ['Rebotes', r.rebotados, 1], ['Fuera de planilla (sin cuenta)', r.fueraPlanilla, 1]]
                .map(function (x) { return '<tr><td>' + esc(x[0]) + '</td>' + (x[2] ? '<td class="n">' + x[1] + '</td>' : celdaN(x[1])) + '</tr>'; }).join('') + '</tbody></table></div>' : vacio('CONTROL no tiene esa semana', '');
            return false;
          });
        } }]);
    });
  }

  /* ── Costos fijos: rendición mensual ── */
  VISTAS.rendicion = function (pag) {
    return Promise.all([traer('cfIngresos'), traer('cfEgresos')]).then(function (r) {
      var anios = aniosDe(r[0].concat(r[1]), function (x) { return Number(String(x.mes || x.fecha || '').slice(0, 4)) || 0; });
      if (!S.anioCf || anios.indexOf(S.anioCf) < 0) S.anioCf = anios[0];
      var meses = rendicionMeses(r[0], r[1], S.anioCf);
      var t = { rec: 0, pres: 0, pag: 0, fijo: 0, vari: 0, ext: 0, pend: 0 };
      meses.forEach(function (m) { t.rec += m.recibido; t.pres += m.presupuesto; t.pag += m.pagado; t.fijo += m.fijo; t.vari += m.variable; t.ext += m.extraordinario; t.pend += m.pendiente; });
      var saldoFin = meses.length ? meses[meses.length - 1].saldo : 0, fijo = Number(D.config.montoFijoMensual) || 0;
      pag.innerHTML =
        '<div class="banda">Yango manda cada mes un monto fijo para los costos fijos de MTG' + (fijo ? ' (<b>' + esc(bs(fijo)) + '</b>)' : '') + '. Aquí se ve si alcanzó: <b>saldo positivo</b> = sobró dinero; <b>negativo</b> = se gastó de más.</div>' +
        '<div class="kpis">' + kpi('Recibido ' + S.anioCf, bs(t.rec), meses.length + ' meses') + kpi('Pagado', bs(t.pag), 'Fijos ' + bs(t.fijo) + ' · extra ' + bs(t.ext)) +
        kpi('Por pagar', bs(t.pend), 'Presupuestado y todavía sin pagar', t.pend ? '' : 'bien') + kpi('Saldo acumulado', bs(saldoFin), saldoFin < 0 ? 'Se gastó más de lo recibido' : 'Dinero que sobra', saldoFin < 0 ? 'mal' : 'bien') + '</div>' +
        '<div class="barra-h"><select id="fAnio" aria-label="Gestión">' + anios.map(function (a) { return '<option' + (a === S.anioCf ? ' selected' : '') + '>' + a + '</option>'; }).join('') + '</select><span class="esp"></span><button class="btn sec" id="bXls">' + ic('excel') + 'Excel</button></div>' +
        '<div class="tabla">' + (meses.length ? '<table><thead><tr><th>Mes</th><th class="n">Recibido de Yango</th><th class="n">Presupuesto</th><th class="n">Pagado</th><th class="n">Costos fijos</th><th class="n">Variables</th><th class="n">Extraordinarios</th><th class="n">Por pagar</th><th class="n">Saldo del mes</th><th class="n">Saldo acumulado</th></tr></thead><tbody>' +
          meses.map(function (m) {
            return '<tr class="clic" data-mes="' + m.mes + '"><td><b>' + esc(D.nombreMes(m.mes)) + '</b></td>' + celdaN(m.recibido) + celdaN(m.presupuesto) + celdaN(m.pagado) + celdaN(m.fijo) + celdaN(m.variable) + celdaN(m.extraordinario) + celdaN(m.pendiente) + celdaN(m.saldoMes, true) + celdaN(m.saldo, true) + '</tr>';
          }).join('') +
          '<tr class="total"><td>Total</td>' + celdaN(t.rec) + celdaN(t.pres) + celdaN(t.pag) + celdaN(t.fijo) + celdaN(t.vari) + celdaN(t.ext) + celdaN(t.pend) + celdaN(t.rec - t.pag, true) + '<td></td></tr></tbody></table>'
          : vacio('Sin movimientos en ' + S.anioCf, 'Registra los abonos de Yango y los pagos del mes.')) + '</div>' +
        '<p class="muted" style="font-size:13px">Toca un mes para ver el detalle por cuenta contable. Los meses se cuentan por el «mes correspondiente» de cada pago (no por la fecha en que se pagó).</p>';
      pag.querySelector('#fAnio').onchange = function () { S.anioCf = Number(this.value); ir(); };
      pag.querySelectorAll('tr[data-mes]').forEach(function (tr) { tr.onclick = function () { detalleMes(tr.getAttribute('data-mes'), r[0], r[1]); }; });
      pag.querySelector('#bXls').onclick = function () {
        excel('Rendicion-costos-fijos-' + S.anioCf, [
          { nombre: 'Rendición ' + S.anioCf, filas: [['Mes', 'Recibido de Yango', 'Presupuesto', 'Pagado', 'Costos fijos', 'Variables', 'Extraordinarios', 'Por pagar', 'Saldo del mes', 'Saldo acumulado']].concat(meses.map(function (m) { return [D.nombreMes(m.mes), m.recibido, m.presupuesto, m.pagado, m.fijo, m.variable, m.extraordinario, m.pendiente, m.saldoMes, m.saldo]; })) },
          { nombre: 'Pagos', filas: [['Mes', 'Fecha de pago', 'Concepto', 'Destinatario', 'Cuenta contable', 'Clasificación', 'Estado', 'Monto']].concat(r[1].filter(function (e) { return String(e.mes).slice(0, 4) === String(S.anioCf); }).sort(function (a, b) { return String(a.mes + a.fecha).localeCompare(b.mes + b.fecha); }).map(function (e) { return [D.nombreMes(e.mes), fechaCorta(e.fecha), e.concepto, e.destinatario, e.cuenta, CLASIF[e.clasif] || e.clasif, e.estado, Number(e.monto) || 0]; })) },
          { nombre: 'Abonos Yango', filas: [['Mes', 'Fecha', 'Monto', 'Factura', 'Empresa', 'Cuenta', 'Nota']].concat(r[0].filter(function (i) { return String(i.mes).slice(0, 4) === String(S.anioCf); }).map(function (i) { return [D.nombreMes(i.mes), fechaCorta(i.fecha), Number(i.monto) || 0, i.factura || '', i.empresa || '', i.cuenta || '', i.nota || '']; })) }
        ]);
      };
    });
  };
  var CLASIF = { fijo: 'Costo fijo', variable: 'Costo variable', extraordinario: 'Gasto extraordinario' };
  function detalleMes(mes, ingresos, egresos) {
    var eg = egresos.filter(function (e) { return e.mes === mes; }), por = {};
    eg.forEach(function (e) { var k = e.cuenta || 'Sin cuenta'; por[k] = por[k] || { pag: 0, pend: 0 }; por[k][e.estado === 'pagado' ? 'pag' : 'pend'] += Number(e.monto) || 0; });
    var rec = ingresos.filter(function (i) { return i.mes === mes; }).reduce(function (s, i) { return s + (Number(i.monto) || 0); }, 0);
    ventana(D.nombreMes(mes), '<p style="margin-bottom:10px">Recibido de Yango: <b>' + esc(bs(rec)) + '</b></p><div class="tabla"><table><thead><tr><th>Cuenta contable</th><th class="n">Pagado</th><th class="n">Por pagar</th></tr></thead><tbody>' +
      Object.keys(por).sort().map(function (k) { return '<tr><td>' + esc(k) + '</td>' + celdaN(por[k].pag) + celdaN(por[k].pend) + '</tr>'; }).join('') + '</tbody></table></div>',
      [{ t: 'Cerrar' }, { t: 'Ver pagos del mes', fn: function () { S.mes = mes; location.hash = '#egresos'; } }]);
  }

  /* ── Costos fijos: abonos de Yango ── */
  VISTAS.ingresos = function (pag) {
    return traer('cfIngresos').then(function (docs) {
      docs.sort(function (a, b) { return String(b.fecha).localeCompare(String(a.fecha)); });
      var tot = docs.reduce(function (s, i) { return s + (Number(i.monto) || 0); }, 0);
      pag.innerHTML = '<div class="barra-h"><p class="muted">Cada depósito que Yango hace a MTG para los costos fijos. Total registrado: <b>' + esc(bs(tot)) + '</b></p><span class="esp"></span>' +
        (D.puedeEditar() ? '<button class="btn" id="bNuevo">' + ic('mas') + 'Registrar abono</button>' : '') + '</div>' +
        '<div class="tabla">' + (docs.length ? '<table><thead><tr><th>Fecha</th><th>Mes que cubre</th><th class="n">Monto</th><th>Factura N.º</th><th>Empresa</th><th>Cuenta de destino</th><th>Nota</th></tr></thead><tbody>' +
          docs.map(function (i) { return '<tr class="clic" data-id="' + esc(i._id) + '"><td>' + esc(fechaCorta(i.fecha)) + '</td><td>' + esc(D.nombreMes(i.mes)) + '</td>' + celdaN(i.monto) + '<td>' + esc(i.factura || '') + '</td><td>' + esc(i.empresa || '') + '</td><td>' + esc(i.cuenta || '') + '</td><td class="envuelve">' + esc(i.nota || '') + '</td></tr>'; }).join('') +
          '</tbody></table>' : vacio('Sin abonos registrados', 'Registra el depósito mensual de Yango para costos fijos.')) + '</div>';
      var bn = pag.querySelector('#bNuevo'); if (bn) bn.onclick = function () { editarIngreso(null); };
      pag.querySelectorAll('tr[data-id]').forEach(function (tr) { tr.onclick = function () { editarIngreso(docs.filter(function (d) { return d._id === tr.getAttribute('data-id'); })[0]); }; });
    });
  };
  function editarIngreso(i) {
    var nuevo = !i; i = i || { fecha: D.hoyISO(), mes: D.hoyISO().slice(0, 7), monto: D.config.montoFijoMensual || '', empresa: D.config.empresas[0] };
    var puede = D.puedeEditar();
    var v = ventana(nuevo ? 'Registrar abono de Yango' : 'Abono del ' + fechaCorta(i.fecha),
      '<div class="rejilla">' + campo('iFecha', 'Fecha del depósito', i.fecha, 'date') + campo('iMes', 'Mes que cubre', i.mes, 'month') + campo('iMonto', 'Monto (Bs)', i.monto === '' ? '' : num(i.monto), 'text', ' inputmode="decimal"') +
      campo('iFac', 'Factura N.º', i.factura || '') + selector('iEmp', 'Empresa', D.config.empresas, i.empresa) + campo('iCta', 'Cuenta de destino', i.cuenta || '') + '</div>' +
      '<div class="fila" style="margin-top:12px"><label for="iNota">Nota</label><textarea id="iNota">' + esc(i.nota || '') + '</textarea></div>',
      puede ? [nuevo ? null : { t: 'Borrar', clase: 'peligro', fn: function () { confirmar('Borrar abono', 'Se borra este abono. No se puede deshacer.', 'Borrar', function () { return D.borrar('cfIngresos', i._id, 'Borró abono de costos fijos ' + fechaCorta(i.fecha) + ' · ' + bs(i.monto)).then(function () { olvidar('cfIngresos'); ir(); }); }); } },
        { t: 'Cancelar' }, { t: 'Guardar', fn: function (v) {
          var d = { fecha: val(v, 'iFecha'), mes: val(v, 'iMes'), monto: leerMonto(val(v, 'iMonto')), factura: val(v, 'iFac'), empresa: val(v, 'iEmp'), cuenta: val(v, 'iCta'), nota: val(v, 'iNota') };
          if (!d.fecha || !d.mes || !d.monto) { aviso('Escribe la fecha, el mes y el monto.'); return false; }
          var p = nuevo ? D.agregar('cfIngresos', d, 'Registró abono de costos fijos ' + D.nombreMes(d.mes) + ' · ' + bs(d.monto)) : D.guardar('cfIngresos', i._id, d, 'Editó abono de costos fijos ' + D.nombreMes(d.mes) + ' · ' + bs(d.monto));
          return p.then(function () { olvidar('cfIngresos'); ir(); });
        } }].filter(Boolean) : [{ t: 'Cerrar' }]);
    if (!puede) v.querySelectorAll('input,select,textarea').forEach(function (x) { x.disabled = true; });
  }

  /* ── Costos fijos: pagos y gastos ── */
  VISTAS.egresos = function (pag) {
    return traer('cfEgresos').then(function (docs) {
      var meses = {}; docs.forEach(function (e) { if (e.mes) meses[e.mes] = 1; });
      var hoy = D.hoyISO().slice(0, 7); meses[hoy] = 1;
      var lista = Object.keys(meses).sort().reverse();
      if (!S.mes || lista.indexOf(S.mes) < 0) S.mes = hoy;
      var del = docs.filter(function (e) { return e.mes === S.mes; }).sort(function (a, b) { return (a.estado === b.estado ? 0 : (a.estado === 'pagado' ? 1 : -1)) || String(a.concepto).localeCompare(String(b.concepto)); });
      var pagado = 0, pend = 0; del.forEach(function (e) { if (e.estado === 'pagado') pagado += Number(e.monto) || 0; else pend += Number(e.monto) || 0; });
      var puede = D.puedeEditar();
      pag.innerHTML = '<div class="barra-h"><select id="fMes" aria-label="Mes">' + lista.map(function (m) { return '<option value="' + m + '"' + (m === S.mes ? ' selected' : '') + '>' + esc(D.nombreMes(m)) + '</option>'; }).join('') + '</select>' +
        '<span class="muted">Pagado <b>' + esc(bs(pagado)) + '</b> · por pagar <b>' + esc(bs(pend)) + '</b></span><span class="esp"></span>' +
        (puede ? '<button class="btn sec" id="bPres">Cargar presupuesto del mes desde la plantilla</button><button class="btn" id="bNuevo">' + ic('mas') + 'Registrar pago o gasto</button>' : '') + '</div>' +
        '<div class="tabla">' + (del.length ? '<table><thead><tr><th>Estado</th><th>Concepto</th><th>Destinatario</th><th>Cuenta contable</th><th>Clasificación</th><th class="n">Monto</th><th>Fecha de pago</th><th>Comentario</th>' + (puede ? '<th></th>' : '') + '</tr></thead><tbody>' +
          del.map(function (e) {
            return '<tr class="clic" data-id="' + esc(e._id) + '"><td>' + (e.estado === 'pagado' ? chip('Pagado', 'ok') : chip('Por pagar', 'aviso')) + '</td><td class="envuelve">' + esc(e.concepto || '') + '</td><td>' + esc(e.destinatario || '') + '</td><td>' + esc(e.cuenta || '') + '</td><td>' +
              (e.clasif === 'extraordinario' ? chip('Extraordinario', 'mal') : esc(CLASIF[e.clasif] || '')) + '</td>' + celdaN(e.monto) + '<td>' + esc(fechaCorta(e.fecha)) + '</td><td class="envuelve">' + esc(e.comentario || '') + '</td>' +
              (puede ? '<td>' + (e.estado !== 'pagado' ? '<button class="btn chico" data-pagar="' + esc(e._id) + '">Marcar pagado</button>' : '') + '</td>' : '') + '</tr>';
          }).join('') + '<tr class="total"><td colspan="5">Total ' + esc(D.nombreMes(S.mes)) + '</td>' + celdaN(pagado + pend) + '<td colspan="' + (puede ? 3 : 2) + '"></td></tr></tbody></table>'
          : vacio('Sin pagos en ' + D.nombreMes(S.mes), puede ? 'Carga el presupuesto desde la plantilla o registra un pago.' : '')) + '</div>';
      pag.querySelector('#fMes').onchange = function () { S.mes = this.value; ir(); };
      var bn = pag.querySelector('#bNuevo'); if (bn) bn.onclick = function () { editarEgreso(null); };
      var bp = pag.querySelector('#bPres'); if (bp) bp.onclick = function () { cargarPresupuesto(S.mes, del); };
      pag.querySelectorAll('[data-pagar]').forEach(function (b) {
        b.onclick = function (ev) {
          ev.stopPropagation();
          var e = del.filter(function (x) { return x._id === b.getAttribute('data-pagar'); })[0];
          ventana('Marcar pagado', '<p style="margin-bottom:10px">' + esc(e.concepto) + ' · <b>' + esc(bs(e.monto)) + '</b></p><div class="rejilla">' + campo('pFecha', 'Fecha de pago', D.hoyISO(), 'date') + campo('pMonto', 'Monto pagado (Bs)', num(e.monto), 'text', ' inputmode="decimal"') + '</div>',
            [{ t: 'Cancelar' }, { t: 'Marcar pagado', fn: function (v) {
              var m = leerMonto(val(v, 'pMonto')), f = val(v, 'pFecha');
              if (!m || !f) { aviso('Escribe la fecha y el monto.'); return false; }
              return D.guardar('cfEgresos', e._id, { estado: 'pagado', fecha: f, monto: m }, 'Pagó ' + e.concepto + ' · ' + bs(m)).then(function () { olvidar('cfEgresos'); ir(); });
            } }]);
        };
      });
      pag.querySelectorAll('tr[data-id]').forEach(function (tr) { tr.onclick = function () { editarEgreso(del.filter(function (d) { return d._id === tr.getAttribute('data-id'); })[0]); }; });
    });
  };
  function editarEgreso(e) {
    var nuevo = !e; e = e || { mes: S.mes, estado: 'pagado', fecha: D.hoyISO(), clasif: 'extraordinario' };
    var puede = D.puedeEditar();
    var v = ventana(nuevo ? 'Registrar pago o gasto' : 'Editar pago',
      '<div class="fila"><label for="gCon">Concepto</label><input id="gCon" value="' + esc(e.concepto || '') + '"></div>' +
      '<div class="rejilla" style="margin-top:12px">' + campo('gDest', 'Destinatario', e.destinatario || '') + campo('gCta', 'Cuenta contable', e.cuenta || '', 'text', ' list="lCuentas"') +
      selector('gCla', 'Clasificación', [['fijo', 'Costo fijo'], ['variable', 'Costo variable'], ['extraordinario', 'Gasto extraordinario']], e.clasif) +
      campo('gMonto', 'Monto (Bs)', e.monto == null ? '' : num(e.monto), 'text', ' inputmode="decimal"') + campo('gMes', 'Mes correspondiente', e.mes, 'month') +
      selector('gEst', 'Estado', [['pagado', 'Pagado'], ['presupuestado', 'Por pagar (presupuestado)']], e.estado) + campo('gFecha', 'Fecha de pago', e.fecha || '', 'date') + '</div>' +
      '<div class="fila" style="margin-top:12px"><label for="gCom">Comentario</label><textarea id="gCom">' + esc(e.comentario || '') + '</textarea></div><datalist id="lCuentas"></datalist>',
      puede ? [nuevo ? null : { t: 'Borrar', clase: 'peligro', fn: function () { confirmar('Borrar pago', 'Se borra «' + e.concepto + '». No se puede deshacer.', 'Borrar', function () { return D.borrar('cfEgresos', e._id, 'Borró pago ' + e.concepto + ' · ' + bs(e.monto)).then(function () { olvidar('cfEgresos'); ir(); }); }); } },
        { t: 'Cancelar' }, { t: 'Guardar', fn: function (v) {
          var d = { concepto: val(v, 'gCon'), destinatario: val(v, 'gDest'), cuenta: val(v, 'gCta'), clasif: val(v, 'gCla'), monto: leerMonto(val(v, 'gMonto')), mes: val(v, 'gMes'), estado: val(v, 'gEst'), fecha: val(v, 'gFecha'), comentario: val(v, 'gCom') };
          if (!d.concepto || !d.monto || !d.mes) { aviso('Escribe el concepto, el monto y el mes.'); return false; }
          if (d.estado === 'pagado' && !d.fecha) { aviso('Escribe la fecha de pago.'); return false; }
          var p = nuevo ? D.agregar('cfEgresos', d, 'Registró pago ' + d.concepto + ' · ' + bs(d.monto)) : D.guardar('cfEgresos', e._id, d, 'Editó pago ' + d.concepto + ' · ' + bs(d.monto));
          return p.then(function () { olvidar('cfEgresos'); S.mes = d.mes; ir(); });
        } }].filter(Boolean) : [{ t: 'Cerrar' }]);
    traer('cfPlantilla').then(function (pl) {
      var c = {}; pl.forEach(function (p) { if (p.cuenta) c[p.cuenta] = 1; });
      v.querySelector('#lCuentas').innerHTML = Object.keys(c).sort().map(function (k) { return '<option value="' + esc(k) + '">'; }).join('');
    });
    if (!puede) v.querySelectorAll('input,select,textarea').forEach(function (x) { x.disabled = true; });
  }
  function cargarPresupuesto(mes, yaDelMes) {
    traer('cfPlantilla').then(function (pl) {
      var activos = pl.filter(function (p) { return p.activo !== false; });
      var ya = {}; yaDelMes.forEach(function (e) { if (e.plantilla) ya[e.plantilla] = 1; });
      var faltan = activos.filter(function (p) { return !ya[p._id]; });
      if (!activos.length) { aviso('La plantilla está vacía. Agrega los costos fijos en «Plantilla de costos».'); return; }
      if (!faltan.length) { aviso('El presupuesto de ' + D.nombreMes(mes) + ' ya está cargado.'); return; }
      var tot = faltan.reduce(function (s, p) { return s + (Number(p.monto) || 0); }, 0);
      ventana('Presupuesto de ' + D.nombreMes(mes), '<p>Se agregan <b>' + faltan.length + '</b> costos como «Por pagar», por <b>' + esc(bs(tot)) + '</b>. Después marcas cada uno como pagado (puedes cambiar el monto real).</p>',
        [{ t: 'Cancelar' }, { t: 'Cargar', fn: function () {
          return faltan.reduce(function (p, x) {
            return p.then(function () { return D.agregar('cfEgresos', { mes: mes, concepto: x.concepto + ' · ' + D.nombreMes(mes), destinatario: x.destinatario || '', cuenta: x.cuenta || '', clasif: x.clasif || 'fijo', monto: Number(x.monto) || 0, estado: 'presupuestado', fecha: '', plantilla: x._id }, 'Presupuesto ' + D.nombreMes(mes) + ': ' + x.concepto); });
          }, Promise.resolve()).then(function () { olvidar('cfEgresos'); ir(); });
        } }]);
    });
  }

  /* ── Costos fijos: plantilla ── */
  VISTAS.plantilla = function (pag) {
    return traer('cfPlantilla').then(function (docs) {
      docs.sort(function (a, b) { return (a.orden || 0) - (b.orden || 0) || String(a.concepto).localeCompare(String(b.concepto)); });
      var tot = docs.filter(function (p) { return p.activo !== false; }).reduce(function (s, p) { return s + (Number(p.monto) || 0); }, 0);
      pag.innerHTML = '<div class="barra-h"><p class="muted">Los costos que se repiten cada mes. Con «Cargar presupuesto del mes» se copian a Pagos y gastos. Total mensual: <b>' + esc(bs(tot)) + '</b></p><span class="esp"></span>' +
        (D.puedeEditar() ? '<button class="btn" id="bNuevo">' + ic('mas') + 'Agregar costo</button>' : '') + '</div>' +
        '<div class="tabla">' + (docs.length ? '<table><thead><tr><th>Concepto</th><th>Destinatario</th><th>Cuenta contable</th><th>Clasificación</th><th class="n">Monto mensual</th><th>Activo</th></tr></thead><tbody>' +
          docs.map(function (p) { return '<tr class="clic" data-id="' + esc(p._id) + '"><td>' + esc(p.concepto) + '</td><td>' + esc(p.destinatario || '') + '</td><td>' + esc(p.cuenta || '') + '</td><td>' + esc(CLASIF[p.clasif] || '') + '</td>' + celdaN(p.monto) + '<td>' + (p.activo === false ? chip('No') : chip('Sí', 'ok')) + '</td></tr>'; }).join('') +
          '<tr class="total"><td colspan="4">Total mensual (activos)</td>' + celdaN(tot) + '<td></td></tr></tbody></table>' : vacio('Plantilla vacía', 'Agrega sueldos, alquiler, Gestora, Caja de Salud, luz, internet…')) + '</div>';
      var bn = pag.querySelector('#bNuevo'); if (bn) bn.onclick = function () { editarPlantilla(null, docs.length); };
      pag.querySelectorAll('tr[data-id]').forEach(function (tr) { tr.onclick = function () { editarPlantilla(docs.filter(function (d) { return d._id === tr.getAttribute('data-id'); })[0]); }; });
    });
  };
  function editarPlantilla(p, orden) {
    var nuevo = !p; p = p || { clasif: 'fijo', activo: true, orden: orden || 0 };
    var puede = D.puedeEditar();
    var v = ventana(nuevo ? 'Agregar costo' : p.concepto,
      '<div class="rejilla">' + campo('lCon', 'Concepto', p.concepto || '') + campo('lDest', 'Destinatario', p.destinatario || '') + campo('lCta', 'Cuenta contable', p.cuenta || '') +
      selector('lCla', 'Clasificación', [['fijo', 'Costo fijo'], ['variable', 'Costo variable']], p.clasif) + campo('lMonto', 'Monto mensual (Bs)', p.monto == null ? '' : num(p.monto), 'text', ' inputmode="decimal"') +
      selector('lAct', 'Activo', [['si', 'Sí'], ['no', 'No (ya no se paga)']], p.activo === false ? 'no' : 'si') + '</div>',
      puede ? [nuevo ? null : { t: 'Borrar', clase: 'peligro', fn: function () { confirmar('Borrar costo', 'Se borra «' + p.concepto + '» de la plantilla. Los pagos ya registrados no cambian.', 'Borrar', function () { return D.borrar('cfPlantilla', p._id, 'Borró de la plantilla ' + p.concepto).then(function () { olvidar('cfPlantilla'); ir(); }); }); } },
        { t: 'Cancelar' }, { t: 'Guardar', fn: function (v) {
          var d = { concepto: val(v, 'lCon'), destinatario: val(v, 'lDest'), cuenta: val(v, 'lCta'), clasif: val(v, 'lCla'), monto: leerMonto(val(v, 'lMonto')), activo: val(v, 'lAct') === 'si', orden: p.orden || 0 };
          if (!d.concepto) { aviso('Escribe el concepto.'); return false; }
          var pr = nuevo ? D.agregar('cfPlantilla', d, 'Agregó a la plantilla ' + d.concepto) : D.guardar('cfPlantilla', p._id, d, 'Editó en la plantilla ' + d.concepto);
          return pr.then(function () { olvidar('cfPlantilla'); ir(); });
        } }].filter(Boolean) : [{ t: 'Cerrar' }]);
    if (!puede) v.querySelectorAll('input,select,textarea').forEach(function (x) { x.disabled = true; });
  }

  /* ── Ajustes ── */
  VISTAS.ajustes = function (pag) {
    var c = D.config, adm = D.esAdmin();
    pag.innerHTML = '<section class="tarjeta"><h2>Cálculo del CPO</h2><p class="sub">Total que Yango debe depositar = (CPO + comisión) ÷ (1 − IVA). Con 6 % y 13 %: CPO 356.202,19 → total 433.993,47 (SEM 52 de 2024).</p>' +
      '<div class="rejilla" style="max-width:640px">' + campo('cCom', 'Comisión de MTG (%)', c.comision, 'number', ' step="0.01"') + campo('cIva', 'IVA (%)', c.iva, 'number', ' step="0.01"') + '</div></section>' +
      '<section class="tarjeta"><h2>Costos fijos</h2><div class="rejilla" style="max-width:640px">' + campo('cFijo', 'Monto fijo mensual de Yango (Bs)', num(c.montoFijoMensual), 'text', ' inputmode="decimal"') +
      campo('cEmp', 'Empresas (separadas por coma)', (c.empresas || []).join(', ')) + '</div></section>' +
      (adm ? '<div><button class="btn" id="bGuardar">Guardar ajustes</button></div>' : '<p class="muted">Solo un administrador puede cambiar los ajustes.</p>') +
      '<section class="tarjeta"><h2>Conexión</h2><div class="tabla"><table><tbody>' +
      '<tr><td>Usuario</td><td>' + esc(D.usuario.correo) + ' · ' + esc(D.usuario.rol) + '</td></tr>' +
      '<tr><td>Lee de CONTROL</td><td>' + (D.demo ? 'Demostración' : 'Sí · semanas del Portal y planillas de CONTROL (solo lectura)') + '</td></tr>' +
      '<tr><td>Base propia</td><td>' + (D.conBase ? chip('Conectada', 'ok') : chip('Sin conectar', 'mal') + ' ' + esc(D.motivoSinBase)) + '</td></tr></tbody></table></div></section>' +
      (adm ? '<section class="tarjeta"><h2>Importar historial de la hoja</h2><p class="sub">Trae el historial de «Reporte Central - MTG»: CPO semanal (SRL 2025, SRL 2026 y UNIPERSONAL), abonos de Yango para costos fijos y pagos de costos fijos. ' +
        'En Google Sheets: <b>Archivo → Descargar → Microsoft Excel (.xlsx)</b>, y elige aquí ese archivo. Puedes importarlo más de una vez: reemplaza lo importado antes, sin duplicar.</p>' +
        '<input type="file" id="fHoja" accept=".xlsx,.xls" style="max-width:420px"><div id="impRes" style="margin-top:12px"></div></section>' : '');
    if (!adm) pag.querySelectorAll('input').forEach(function (x) { x.disabled = true; });
    var fh = pag.querySelector('#fHoja');
    if (fh) fh.onchange = function () { if (fh.files[0]) importarHoja(fh.files[0], pag.querySelector('#impRes')); };
    var b = pag.querySelector('#bGuardar');
    if (b) b.onclick = function () {
      var d = { comision: Number(pag.querySelector('#cCom').value) || 0, iva: Number(pag.querySelector('#cIva').value) || 0, montoFijoMensual: leerMonto(pag.querySelector('#cFijo').value),
        empresas: pag.querySelector('#cEmp').value.split(',').map(function (x) { return x.trim(); }).filter(Boolean) };
      if (!d.empresas.length) d.empresas = ['SRL'];
      b.disabled = true; b.innerHTML = anillo() + 'Guardando';
      D.guardar('config', 'general', d, 'Cambió ajustes: comisión ' + d.comision + ' %, IVA ' + d.iva + ' %, fijo ' + bs(d.montoFijoMensual)).then(function () { Object.assign(D.config, d); aviso('Ajustes guardados'); ir(); }, function (e) { aviso(e.message); b.disabled = false; b.textContent = 'Guardar ajustes'; });
    };
  };

  /* Importación de la hoja vieja: muestra el resumen y guarda solo si el usuario confirma */
  function importarHoja(archivo, caja) {
    if (!window.XLSX || !window.IMPORTAR) { aviso('La herramienta de Excel todavía está cargando. Intenta en un momento.'); return; }
    caja.innerHTML = cargando('Leyendo el archivo…');
    var lector = new FileReader();
    lector.onload = function () {
      var r;
      try { r = IMPORTAR.leerLibro(XLSX.read(new Uint8Array(lector.result), { type: 'array', cellDates: true })); }
      catch (e) { console.error(e); caja.innerHTML = '<p class="neg">No se pudo leer el archivo. ¿Es el Excel descargado de la hoja?</p>'; return; }
      traer('cpo').then(function (docs) {
        var porId = {}; docs.forEach(function (d) { porId[d._id] = d; });
        // No pisar semanas en las que el equipo ya registró depósitos en este sistema
        var respetar = r.cpo.filter(function (x) { var y = porId[x.id]; return y && y.fuente !== 'hoja' && (y.abonos || []).length; });
        var cpo = r.cpo.filter(function (x) { return respetar.indexOf(x) < 0; });
        caja.innerHTML = '<div class="tabla"><table><thead><tr><th>Pestaña</th><th>Empresa</th><th class="n">Semanas</th><th class="n">CPO (pago a repartidores)</th><th class="n">Depositado</th></tr></thead><tbody>' +
          r.resumen.map(function (t) { return '<tr><td>' + esc(t.hoja) + '</td><td>' + esc(t.empresa) + '</td><td class="n">' + t.semanas + '</td>' + celdaN(t.cpo) + celdaN(t.recibido) + '</tr>'; }).join('') +
          '<tr><td>Ingresos.Costos.Fijos</td><td>Abonos de Yango</td><td class="n">' + r.ingresos.length + '</td>' + celdaN(r.totIngresos) + '<td></td></tr>' +
          '<tr><td>Flujo.Costos.Fijos</td><td>Pagos y gastos</td><td class="n">' + r.egresos.length + '</td>' + celdaN(r.totEgresos) + '<td></td></tr></tbody></table></div>' +
          (respetar.length ? '<p class="muted">No se tocan ' + respetar.length + ' semana(s) que ya tienen depósitos registrados aquí: ' + esc(respetar.map(function (x) { return x.id; }).join(', ')) + '.</p>' : '') +
          (r.faltan.length ? '<p class="neg">No encontré: ' + esc(r.faltan.join(', ')) + '.</p>' : '') +
          (r.problemas.length ? '<p class="neg">' + r.problemas.map(esc).join('<br>') + '</p>' : '') +
          '<p class="muted">Revisa que los totales coincidan con la hoja. Lo raro de la hoja (fechas o montos escritos mal) queda en la nota de cada semana.</p>' +
          '<div style="margin-top:10px"><button class="btn" id="bImp">Importar ' + (cpo.length + r.ingresos.length + r.egresos.length) + ' registros</button></div><div id="impProg" style="margin-top:8px"></div>';
        caja.querySelector('#bImp').onclick = function () {
          var b = this, prog = caja.querySelector('#impProg'); b.disabled = true; b.innerHTML = anillo() + 'Importando';
          function av(t) { return function (n, de) { prog.innerHTML = '<p class="muted">' + t + ': ' + n + ' de ' + de + '</p>'; }; }
          D.guardarLote('cpo', cpo, 'Importó de la hoja ' + cpo.length + ' semanas de CPO', av('CPO semanal'))
            .then(function () { return D.guardarLote('cfIngresos', r.ingresos, 'Importó de la hoja ' + r.ingresos.length + ' abonos de costos fijos · ' + bs(r.totIngresos), av('Abonos de Yango')); })
            .then(function () { return D.guardarLote('cfEgresos', r.egresos, 'Importó de la hoja ' + r.egresos.length + ' pagos de costos fijos · ' + bs(r.totEgresos), av('Pagos y gastos')); })
            .then(function () { olvidar('cpo', 'cfIngresos', 'cfEgresos'); prog.innerHTML = ''; b.innerHTML = 'Importado ✓'; aviso('Historial importado'); },
              function (e) { console.error(e); aviso('Se cortó la importación: ' + e.message + '. Puedes volver a intentarlo: no duplica.'); b.disabled = false; b.textContent = 'Reintentar'; });
        };
      });
    };
    lector.readAsArrayBuffer(archivo);
  }

  /* ── Bitácora ── */
  VISTAS.bitacora = function (pag) {
    return D.listarBitacora().then(function (l) {
      pag.innerHTML = '<div class="tabla">' + (l.length ? '<table><thead><tr><th>Cuándo</th><th>Quién</th><th>Qué hizo</th></tr></thead><tbody>' +
        l.map(function (x) { return '<tr><td>' + esc(fechaHora(x.cuando)) + '</td><td>' + esc(x.quien) + '</td><td class="envuelve">' + esc(x.accion) + '</td></tr>'; }).join('') + '</tbody></table>' : vacio('Sin movimientos', 'Aquí se anota cada cambio que se guarda.')) + '</div>';
    });
  };

  /* ══════════ arranque ══════════ */
  aplicarTema();
  raiz.innerHTML = cargando('Abriendo Conciliaciones…');
  D.iniciar().then(D.revisarSesion).then(function (u) { if (u) arrancarApp(); else pintarLogin(); }, function (e) { console.error(e); pintarLogin('No se pudo conectar. Revisa tu internet.'); });
})();

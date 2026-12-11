/* ══════════════════════════════════════════════════════════
   CONCILIACIONES · datos
   - Entrada con el usuario del Panel (igual que CONTROL).
   - Lee de CONTROL / Portal (solo lectura): semanas de pago de repartidores y planillas.
   - Guarda en su propio proyecto de Firebase: CPO semanal, abonos y costos fijos.
   - ?demo en la dirección = datos de ejemplo en memoria (no toca Firebase).
   ══════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var C = window.CONCI;
  var demo = /[?&]demo\b/.test(location.search);
  var apps = {}, auth = {}, db = {};
  var D = window.DATOS = {
    demo: demo,
    usuario: null,        // { correo, nombre, rol }
    conBase: false,       // ¿hay base propia para guardar?
    motivoSinBase: '',
    config: Object.assign({}, C.porDefecto)
  };

  /* ══════════ utilidades de fechas y montos ══════════ */
  function r2(n) { return Math.round((Number(n) || 0) * 100) / 100; }
  D.r2 = r2;
  /* Semana ISO (lunes a domingo): las semanas de Yango coinciden (SEM1 2026 = 29/12/2025 al 04/01/2026) */
  D.lunesDeSemana = function (anio, sem) {
    var e = new Date(Date.UTC(anio, 0, 4)), dia = e.getUTCDay() || 7;
    e.setUTCDate(e.getUTCDate() - dia + 1 + (sem - 1) * 7);
    return e;
  };
  D.semanaDe = function (fecha) {
    var d = new Date(Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()));
    var dia = d.getUTCDay() || 7; d.setUTCDate(d.getUTCDate() + 4 - dia);
    var ini = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return { anio: d.getUTCFullYear(), semana: Math.ceil(((d - ini) / 864e5 + 1) / 7) };
  };
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  D.MESES = MESES;
  function dm(d) { return ('0' + d.getUTCDate()).slice(-2) + '/' + ('0' + (d.getUTCMonth() + 1)).slice(-2); }
  D.rango = function (anio, sem) {
    var l = D.lunesDeSemana(anio, sem), dmn = new Date(l.getTime() + 6 * 864e5);
    return dm(l) + ' al ' + dm(dmn) + '/' + dmn.getUTCFullYear();
  };
  D.idSemana = function (anio, sem) { return anio + '-' + ('0' + sem).slice(-2); };
  /* SRL usa AAAA-SS; otra empresa en la misma semana, AAAA-SS-EMPRESA (la hoja vieja tenía SRL y UNIPERSONAL a la vez) */
  D.idCpo = function (anio, sem, emp) { return D.idSemana(anio, sem) + (emp && emp !== 'SRL' ? '-' + emp : ''); };
  /* Mes de un ISO yyyy-mm-dd → yyyy-mm */
  D.mesDe = function (iso) { return String(iso || '').slice(0, 7); };
  D.nombreMes = function (ym) { var p = String(ym).split('-'); return p.length < 2 ? ym : MESES[Number(p[1]) - 1] + ' ' + p[0]; };
  D.hoyISO = function () { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };

  /* ══════════ cálculo del CPO ══════════
     Yango deposita: CPO (pago a repartidores) + comisión de MTG + IVA.
     El IVA va «dentro» del total: total = (CPO + comisión) / (1 − 13 %).
     Ejemplo real SEM 52: 356.202,19 + 21.372,13 + 56.419,15 = 433.993,47 */
  D.calcularCpo = function (cpo, cfg) {
    cfg = cfg || D.config;
    var comExacta = cpo * (Number(cfg.comision) || 0) / 100, com = r2(comExacta);
    var t = Number(cfg.iva) || 0;
    var total = t < 100 ? r2((cpo + comExacta) / (1 - t / 100)) : 0;   // igual que la hoja: sin redondear la comisión antes
    return { cpo: r2(cpo), comision: com, iva: r2(total - cpo - com), total: total };
  };

  /* ══════════ arranque y sesión ══════════ */
  D.iniciar = function () {
    if (demo) { DEMO.sembrar(); D.conBase = true; return Promise.resolve(); }
    apps.panel = firebase.initializeApp(C.firebasePanel, 'panel');
    apps.control = firebase.initializeApp(C.firebaseControl, 'control');
    apps.portal = firebase.initializeApp(C.firebasePortal, 'portal');
    ['panel', 'control', 'portal'].forEach(function (k) { auth[k] = apps[k].auth(); db[k] = apps[k].firestore(); });
    if (C.firebaseConci) {
      apps.conci = firebase.initializeApp(C.firebaseConci, 'conci');
      auth.conci = apps.conci.auth(); db.conci = apps.conci.firestore();
    } else {
      D.motivoSinBase = 'Todavía no se conectó la base propia de Conciliaciones (proyecto de Firebase). Por ahora puedes ver los datos de CONTROL, pero no guardar.';
    }
    return Promise.resolve();
  };

  function esperarAuth(a) {
    return new Promise(function (ok) { var fin = a.onAuthStateChanged(function (u) { fin(); ok(u); }); });
  }
  /* ¿Ya hay sesión abierta? Devuelve el usuario o null */
  D.revisarSesion = function () {
    if (demo) { D.usuario = { correo: 'demo@contaxbolivia.com', nombre: 'Modo demostración', rol: 'admin' }; return Promise.resolve(D.usuario); }
    var lista = [esperarAuth(auth.panel), esperarAuth(auth.control), esperarAuth(auth.portal)];
    if (auth.conci) lista.push(esperarAuth(auth.conci));
    return Promise.all(lista).then(function (us) {
      if (!us[0] || !us[1] || !us[2]) return null;
      return us[1].getIdTokenResult(true).then(function (t) {
        var c = t.claims || {};
        if (!(c.nm === true && /^(admin|operador|lectura)$/.test(c.rol || ''))) return null;
        D.usuario = { correo: us[1].email, nombre: us[1].displayName || us[1].email, rol: c.rol };
        if (auth.conci) {
          if (us[3]) D.conBase = true;
          else return abrirBase().then(function () { return D.usuario; });
        }
        return D.usuario;
      });
    });
  };

  function puente(accion, datos) {
    return auth.panel.currentUser.getIdToken(true).then(function (idToken) {
      return fetch(C.puenteUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action: accion, idToken: idToken }, datos || {})) });
    }).then(function (r) { return r.json(); }).then(function (r) {
      if (!r || !r.ok) throw new Error((r && r.error) || 'El Panel no respondió. Intenta de nuevo.');
      return r;
    });
  }
  var llave = null;
  /* La base propia usa la misma cuenta espejo que CONTROL (la crea el puente del Panel) */
  function abrirBase() {
    var p = llave ? Promise.resolve(llave) : puente('admin_ctrl_sesion', { reponer: false });
    return p.then(function (r) {
      llave = r;
      return auth.conci.signInWithEmailAndPassword(r.correo, r.llave);
    }).then(function () { D.conBase = true; }, function (e) {
      console.warn('Base propia:', e && e.code);
      D.conBase = false;
      D.motivoSinBase = 'Tu usuario todavía no está habilitado en la base de Conciliaciones (falta que el puente del Panel cree la cuenta). Puedes ver los datos de CONTROL, pero no guardar.';
    });
  }

  D.entrar = function (correo, clave, avance) {
    if (demo) return D.revisarSesion();
    return auth.panel.signInWithEmailAndPassword(correo, clave).then(function () {
      avance && avance('Verificando con el Panel…');
      return puente('admin_ctrl_sesion', { reponer: false });
    }).then(function (r) {
      llave = r;
      avance && avance('Conectando con CONTROL…');
      var abrir = function (x) { return Promise.all([auth.control.signInWithEmailAndPassword(x.correo, x.llave), auth.portal.signInWithEmailAndPassword(x.correo, x.llave)]); };
      return abrir(r).catch(function () { return puente('admin_ctrl_sesion', { reponer: true }).then(function (x) { llave = x; return abrir(x); }); });
    }).then(function () {
      return D.revisarSesion();
    }).then(function (u) {
      if (!u) throw new Error('Tu usuario no tiene acceso. Pide al administrador que te lo dé en Panel → Usuarios (columna CONTROL).');
      return u;
    }).catch(function (e) {
      return D.salir(true).then(function () { throw e; });
    });
  };

  D.salir = function (sinRecargar) {
    if (demo) { if (!sinRecargar) location.reload(); return Promise.resolve(); }
    var l = ['panel', 'control', 'portal', 'conci'].filter(function (k) { return auth[k]; }).map(function (k) { return auth[k].signOut(); });
    return Promise.all(l).catch(function () { }).then(function () { if (!sinRecargar) location.reload(); });
  };

  D.puedeEditar = function () { return D.conBase && D.usuario && /^(admin|operador)$/.test(D.usuario.rol); };
  D.esAdmin = function () { return D.conBase && D.usuario && D.usuario.rol === 'admin'; };

  /* ══════════ base propia (CPO, abonos, costos fijos) ══════════ */
  function sello() { return { actualizado: demo ? new Date() : firebase.firestore.FieldValue.serverTimestamp(), quien: D.usuario ? D.usuario.correo : '' }; }
  D.listar = function (col) {
    if (demo) return Promise.resolve(DEMO.listar(col));
    if (!D.conBase) return Promise.resolve([]);
    return db.conci.collection(col).get().then(function (q) { var a = []; q.forEach(function (d) { a.push(Object.assign({ _id: d.id }, d.data())); }); return a; });
  };
  D.leer = function (col, id) {
    if (demo) return Promise.resolve(DEMO.leer(col, id));
    if (!D.conBase) return Promise.resolve(null);
    return db.conci.collection(col).doc(id).get().then(function (d) { return d.exists ? Object.assign({ _id: d.id }, d.data()) : null; });
  };
  D.guardar = function (col, id, datos, detalle) {
    if (!D.puedeEditar()) return Promise.reject(new Error('Sin permiso para guardar.'));
    var x = Object.assign({}, datos, sello()); delete x._id;
    var p = demo ? Promise.resolve(DEMO.guardar(col, id, x)) : db.conci.collection(col).doc(id).set(x, { merge: true });
    return p.then(function () { return D.bitacora(detalle || ('Guardó ' + col + ' ' + id)); }).then(function () { return id; });
  };
  D.agregar = function (col, datos, detalle) {
    if (!D.puedeEditar()) return Promise.reject(new Error('Sin permiso para guardar.'));
    var x = Object.assign({}, datos, sello(), { creado: demo ? new Date() : firebase.firestore.FieldValue.serverTimestamp() }); delete x._id;
    var p = demo ? Promise.resolve(DEMO.agregar(col, x)) : db.conci.collection(col).add(x).then(function (r) { return r.id; });
    return p.then(function (id) { return D.bitacora(detalle || ('Agregó en ' + col)).then(function () { return id; }); });
  };
  D.borrar = function (col, id, detalle) {
    if (!D.puedeEditar()) return Promise.reject(new Error('Sin permiso.'));
    var p = demo ? Promise.resolve(DEMO.borrar(col, id)) : db.conci.collection(col).doc(id).delete();
    return p.then(function () { return D.bitacora(detalle || ('Borró ' + col + ' ' + id)); });
  };
  /* Guarda muchos documentos de una vez (importación). items = [{id, datos}]. Una sola línea en la bitácora. */
  D.guardarLote = function (col, items, detalle, avance) {
    if (!D.puedeEditar()) return Promise.reject(new Error('Sin permiso para guardar.'));
    if (demo) { items.forEach(function (it) { DEMO.guardar(col, it.id, Object.assign({}, it.datos, sello())); }); return D.bitacora(detalle); }
    var grupos = []; for (var i = 0; i < items.length; i += 400) grupos.push(items.slice(i, i + 400));
    var hechos = 0;
    return grupos.reduce(function (p, g) {
      return p.then(function () {
        var b = db.conci.batch();
        g.forEach(function (it) { b.set(db.conci.collection(col).doc(it.id), Object.assign({}, it.datos, sello()), { merge: true }); });
        return b.commit().then(function () { hechos += g.length; if (avance) avance(hechos, items.length); });
      });
    }, Promise.resolve()).then(function () { return D.bitacora(detalle); });
  };
  D.bitacora = function (accion) {
    var x = { accion: String(accion).slice(0, 400), quien: D.usuario ? D.usuario.correo : '', cuando: demo ? new Date() : firebase.firestore.FieldValue.serverTimestamp() };
    if (demo) { DEMO.agregar('bitacora', x); return Promise.resolve(); }
    if (!D.conBase) return Promise.resolve();
    return db.conci.collection('bitacora').add(x).catch(function (e) { console.warn('bitácora', e); });
  };
  D.listarBitacora = function () {
    if (demo) return Promise.resolve(DEMO.listar('bitacora').sort(function (a, b) { return b.cuando - a.cuando; }));
    if (!D.conBase) return Promise.resolve([]);
    return db.conci.collection('bitacora').orderBy('cuando', 'desc').limit(200).get().then(function (q) { var a = []; q.forEach(function (d) { var x = d.data(); x.cuando = x.cuando && x.cuando.toDate ? x.cuando.toDate() : null; a.push(x); }); return a; });
  };
  D.cargarConfig = function () {
    return D.leer('config', 'general').then(function (c) { if (c) Object.assign(D.config, c); return D.config; }, function () { return D.config; });
  };

  /* ══════════ lectura de CONTROL (solo lectura) ══════════
     Una semana de pago = los documentos de «semanas» del Portal con orden = año*100 + semana.
     Estados: pendiente · no_habilitado · en_planilla · pagado (ver INTEGRACION-NUCLEO-YANGO.md). */
  D.resumirSemanas = function (docs) {
    var r = { repartidores: 0, total: 0, pagado: 0, enPlanilla: 0, pendiente: 0, retenido: 0, noHabilitados: 0, rebotados: 0, fueraPlanilla: 0, porCiudad: {}, nPagados: 0, nPendientes: 0 };
    docs.forEach(function (x) {
      var imp = Number(x.importe) || 0, est = x.estado || 'pendiente', ci = x.ciudad || '—';
      r.repartidores++; r.total += imp;
      if (!r.porCiudad[ci]) r.porCiudad[ci] = { total: 0, n: 0 };
      r.porCiudad[ci].total += imp; r.porCiudad[ci].n++;
      if (est === 'pagado') { r.pagado += imp; r.nPagados++; }
      else if (est === 'en_planilla') r.enPlanilla += imp;
      else if (est === 'no_habilitado' || imp === 0) r.noHabilitados++;
      else { r.pendiente += imp; r.nPendientes++; if (x.retenido) r.retenido += imp; }
      if (x.rebote) r.rebotados++;
      if (x.fueraDePlanilla) r.fueraPlanilla++;
    });
    ['total', 'pagado', 'enPlanilla', 'pendiente', 'retenido'].forEach(function (k) { r[k] = r2(r[k]); });
    Object.keys(r.porCiudad).forEach(function (k) { r.porCiudad[k].total = r2(r.porCiudad[k].total); });
    return r;
  };
  D.semanaControl = function (anio, sem) {
    if (demo) return Promise.resolve(D.resumirSemanas(DEMO.semanasControl(anio, sem)));
    return db.portal.collection('semanas').where('orden', '==', anio * 100 + sem).get().then(function (q) {
      var a = []; q.forEach(function (d) { a.push(d.data()); });
      return D.resumirSemanas(a);
    });
  };
  /* La semana más reciente que CONTROL importó */
  D.ultimaSemanaControl = function () {
    if (demo) { var s = D.semanaDe(new Date()); return Promise.resolve({ anio: s.anio, semana: s.semana - 1 }); }
    return db.portal.collection('semanas').orderBy('orden', 'desc').limit(1).get().then(function (q) {
      var o = 0; q.forEach(function (d) { o = d.data().orden; });
      return o ? { anio: Math.floor(o / 100), semana: o % 100 } : null;
    });
  };
  /* Planillas del banco generadas en CONTROL (las últimas 60) */
  D.planillasControl = function () {
    if (demo) return Promise.resolve(DEMO.planillas());
    return db.control.collection('pagos').orderBy('creado', 'desc').limit(60).get().then(function (q) {
      var a = []; q.forEach(function (d) { var x = d.data(); x._id = d.id; x.creado = x.creado && x.creado.toDate ? x.creado.toDate() : null; a.push(x); }); return a;
    });
  };

  /* ══════════ modo demostración (datos inventados, en memoria) ══════════ */
  var DEMO = (function () {
    var M = {}, n = 0;
    function col(c) { return M[c] || (M[c] = {}); }
    function semilla(i) { var x = Math.sin(i * 9301 + 49297) * 233280; return x - Math.floor(x); }
    return {
      listar: function (c) { var o = col(c); return Object.keys(o).map(function (k) { return Object.assign({ _id: k }, o[k]); }); },
      leer: function (c, id) { var o = col(c)[id]; return o ? Object.assign({ _id: id }, o) : null; },
      guardar: function (c, id, x) { col(c)[id] = Object.assign(col(c)[id] || {}, x); },
      agregar: function (c, x) { var id = 'd' + (++n); col(c)[id] = x; return id; },
      borrar: function (c, id) { delete col(c)[id]; },
      semanasControl: function (anio, sem) {
        var a = [], base = anio * 100 + sem, nn = 600 + Math.floor(semilla(base) * 80);
        for (var i = 0; i < nn; i++) {
          var r = semilla(base + i), imp = r < 0.06 ? 0 : Math.round((250 + r * 1600) * 100) / 100;
          var est = imp === 0 ? 'no_habilitado' : (r < 0.15 ? 'pendiente' : 'pagado');
          a.push({ importe: imp, estado: est, ciudad: ['SCZ', 'CBBA', 'LPZ'][i % 3], retenido: est === 'pendiente' && r < 0.1 });
        }
        return a;
      },
      planillas: function () { return []; },
      sembrar: function () {
        var hoy = D.semanaDe(new Date()), cfg = D.config;
        for (var k = 8; k >= 1; k--) {
          var s = hoy.semana - k, a = hoy.anio; if (s < 1) { s += 52; a--; }
          var res = D.resumirSemanas(this.semanasControl(a, s)), c = D.calcularCpo(res.total, cfg);
          var recibido = k === 3 ? r2(c.total - 3616.82) : (k === 1 ? 0 : c.total);
          var abonos = recibido ? [{ fecha: D.lunesDeSemana(a, s + 1).toISOString().slice(0, 10), monto: recibido, codigo: 'BG-' + (1000 + k) }] : [];
          col('cpo')[D.idSemana(a, s)] = { anio: a, semana: s, empresa: 'SRL', cpo: res.total, fuente: 'control', control: res, abonos: abonos, nota: '' };
        }
        var plantilla = [['Sueldos', 'EQUIPO FOOD DELIVERY', 'Planillas', 45021.8], ['Alquiler de oficina', 'Propietario oficina', 'Alquileres', 15729.6], ['Contax', 'CONTAX', 'Control Riders', 15010],
          ['Gestora', 'GESTORA PUBLICA', 'Aportes Laborales y Patronales', 10274.19], ['Impuestos (sueldos, IVA e IT)', 'IMPUESTOS', 'Impuestos Nacionales', 9672.6],
          ['Caja de Salud 10 %', 'CAJA DE SALUD', 'Caja de Salud', 5157.73], ['Limpieza', 'Empresa de limpieza', 'Servicios de Limpieza', 4200], ['Luz', 'CRE', 'Servicios Básicos', 2974.2], ['Internet', 'AXS', 'Internet', 659]];
        plantilla.forEach(function (p, i) { col('cfPlantilla')['p' + i] = { concepto: p[0], destinatario: p[1], cuenta: p[2], monto: p[3], clasif: 'fijo', activo: true, orden: i }; });
        var d = new Date(), meses = [];
        for (var m = 2; m >= 0; m--) { var f = new Date(d.getFullYear(), d.getMonth() - m, 1); meses.push(f.getFullYear() + '-' + ('0' + (f.getMonth() + 1)).slice(-2)); }
        cfg.montoFijoMensual = 109000;
        meses.forEach(function (mes, j) {
          col('cfIngresos')['i' + j] = { fecha: mes + '-10', monto: 109000, mes: mes, factura: String(40 + j), empresa: 'SRL', cuenta: 'BMSC', nota: 'Abono costos fijos' };
          plantilla.forEach(function (p, i) {
            var pagado = j < 2 || i < 5;
            col('cfEgresos')['e' + j + '_' + i] = { mes: mes, fecha: pagado ? mes + '-' + ('0' + (5 + i)).slice(-2) : '', concepto: p[0] + ' · ' + D.nombreMes(mes), destinatario: p[1], cuenta: p[2], monto: p[3], clasif: 'fijo', estado: pagado ? 'pagado' : 'presupuestado' };
          });
          if (j === 1) col('cfEgresos')['x' + j] = { mes: mes, fecha: mes + '-20', concepto: 'Reparación de aire acondicionado', destinatario: 'Técnico', cuenta: 'Mantenimiento de Oficina', monto: 1850, clasif: 'extraordinario', estado: 'pagado' };
        });
      }
    };
  })();
})();

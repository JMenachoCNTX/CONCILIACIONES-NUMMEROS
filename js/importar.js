/* CONCILIACIONES · NUMMEROS — lee el Excel descargado de la hoja «Reporte Central - MTG».
   Solo interpreta el libro (no guarda nada): devuelve lo que se va a guardar y un resumen para revisar.
   Pestañas que usa:
   - Detalle.Semanal.SRL 2025 / Detalle.Semanal.SRL 2026 (empresa SRL) y Detalle.Semanal.UNIP (UNIPERSONAL) → cpo
   - Ingresos.Costos.Fijos → cfIngresos
   - Flujo.Costos.Fijos (sin las filas «ABONO COSTOS», que ya están en Ingresos) → cfEgresos
   Los id son fijos (hoja-…, AAAA-SS), así que importar dos veces reemplaza en vez de duplicar. */
(function () {
  'use strict';
  var MESES = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];
  function r2(n) { return Math.round((Number(n) || 0) * 100) / 100; }
  function txt(v) { return v == null ? '' : (v instanceof Date ? v.toISOString().slice(0, 10) : String(v).trim()); }
  function dos(n) { return ('0' + n).slice(-2); }

  /* Monto: número del Excel o texto «1.234,56», «58,657,01», «76.808.32». Devuelve null si no es un monto. */
  function monto(v) {
    if (typeof v === 'number') return isFinite(v) ? r2(v) : null;
    var s = txt(v);
    if (!s || /[a-zA-Z#]/.test(s) || /^\d{1,2}\/\d{1,2}\/\d{2,4}$/.test(s)) return null;
    s = s.replace(/[^\d.,-]/g, '');
    if (!/\d/.test(s)) return null;
    var m = s.match(/^(-?[\d.,]*?)[.,](\d{1,2})$/);
    var n = m ? parseFloat(m[1].replace(/[.,]/g, '') + '.' + m[2]) : parseFloat(s.replace(/[.,]/g, ''));
    return isFinite(n) ? r2(n) : null;
  }
  /* Fecha: Date del Excel, «26/8/2024», «1/3/25», «21 octubre» (año del contexto). Devuelve AAAA-MM-DD o ''. */
  function fecha(v, anioCtx) {
    if (v instanceof Date && !isNaN(v)) return v.getFullYear() + '-' + dos(v.getMonth() + 1) + '-' + dos(v.getDate());
    var s = txt(v), m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
    if (m) {
      var a = Number(m[3]); if (a < 100) a += 2000;
      var me = Number(m[2]), d = Number(m[1]);
      return me >= 1 && me <= 12 && d >= 1 && d <= 31 ? a + '-' + dos(me) + '-' + dos(d) : '';
    }
    m = s.toUpperCase().match(/^(\d{1,2})\s+(?:DE\s+)?([A-ZÁÉÍÓÚ]+)$/);
    if (m && anioCtx) { var k = MESES.indexOf(m[2]); if (k >= 0) return anioCtx + '-' + dos(k + 1) + '-' + dos(Number(m[1])); }
    return '';
  }
  function filas(wb, nombre) {
    var ws = wb.Sheets[nombre];
    return ws ? XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '' }) : null;
  }
  function inicio(f, a, b) {
    for (var i = 0; i < Math.min(f.length, 10); i++) if (txt(f[i][0]).toUpperCase() === a && txt(f[i][1]).toUpperCase().indexOf(b) === 0) return i + 1;
    return -1;
  }
  function apuntar(nota, etiqueta, v) { var s = txt(v); if (s && s !== '-' && monto(v) !== 0) nota.push(etiqueta + ': «' + s + '»'); }

  /* ── CPO semanal ── */
  function leerCpo(wb, nombre, empresa, anioHoja, out) {
    var f = filas(wb, nombre);
    if (!f) { out.faltan.push(nombre); return; }
    var ini = inicio(f, 'NRO', 'SEMANA');
    if (ini < 0) { out.faltan.push(nombre + ' (sin encabezado «Nro · SEMANA»)'); return; }
    var tot = { hoja: nombre, empresa: empresa, semanas: 0, cpo: 0, recibido: 0 };
    for (var i = ini; i < f.length; i++) {
      var x = f[i], m = txt(x[1]).toUpperCase().replace(/\s+/g, '').match(/^SEM(\d{1,2})(?:G(\d{4}))?$/);
      if (!m) continue;
      var sem = Number(m[1]), anio = m[2] ? Number(m[2]) : anioHoja, cpo = monto(x[3]);
      if (!cpo) continue;                                   // semanas todavía vacías
      var nota = [], abonos = [];
      var ing = monto(x[7]), fIng = fecha(x[9], anio);
      if (ing) abonos.push({ fecha: fIng, monto: ing, codigo: '' });
      else apuntar(nota, 'Ingreso en cuenta', x[7]);
      if (!fIng) apuntar(nota, 'Fecha de abono', x[9]);
      if (empresa === 'SRL') {
        var dif = monto(x[10]), fDif = fecha(x[11], anio), cod = txt(x[12]);
        if (dif) abonos.push({ fecha: fDif, monto: dif, codigo: /^[\d-]+$/.test(cod) ? cod : '' });
        else apuntar(nota, 'Diferencia abonada', x[10]);
        if (!fDif) apuntar(nota, 'Fecha del abono de la diferencia', x[11]);
        if (cod && !/^[\d-]+$/.test(cod)) apuntar(nota, 'Código banco', cod);
        if (/[a-zA-Z]/.test(txt(x[14]))) apuntar(nota, 'Saldo', x[14]);
      }
      var id = anio + '-' + dos(sem) + (empresa === 'SRL' ? '' : '-' + empresa);
      out.cpo.push({ id: id, datos: { anio: anio, semana: sem, orden: anio * 100 + sem, empresa: empresa, cpo: cpo, abonos: abonos, fuente: 'hoja',
        nota: nota.length ? 'De la hoja: ' + nota.join(' · ') : '', hoja: { pestana: nombre, rango: txt(x[2]), aRecibir: monto(x[6]) } } });
      tot.semanas++; tot.cpo = r2(tot.cpo + cpo); tot.recibido = r2(tot.recibido + abonos.reduce(function (s, a) { return s + a.monto; }, 0));
    }
    out.resumen.push(tot);
  }

  /* ── Costos fijos: abonos de Yango ── */
  function leerIngresos(wb, out) {
    var nombre = 'Ingresos.Costos.Fijos', f = filas(wb, nombre);
    if (!f) { out.faltan.push(nombre); return; }
    var ini = inicio(f, 'NRO', 'FECHA');
    for (var i = Math.max(ini, 0); i < f.length; i++) {
      var x = f[i], nro = txt(x[0]), m = monto(x[2]), fe = fecha(x[1]);
      if (!/^\d+$/.test(nro) || !m) continue;
      if (!fe) { out.problemas.push(nombre + ' fila ' + nro + ': fecha «' + txt(x[1]) + '» no válida'); continue; }
      var nota = [txt(x[12]) || 'Abono costos fijos'];
      if (txt(x[8])) nota.push('Mes contabilización: ' + txt(x[8]));
      if (txt(x[6]) && txt(x[6]) !== '-') nota.push('Destino: ' + txt(x[6]));
      out.ingresos.push({ id: 'hoja-i-' + nro, datos: { fecha: fe, mes: fe.slice(0, 7), monto: m, factura: txt(x[5]), empresa: txt(x[11]) || 'SRL',
        cuenta: txt(x[7]) === '-' ? '' : txt(x[7]), nota: nota.join(' · '), fuente: 'hoja' } });
    }
  }

  /* ── Costos fijos: pagos y gastos ── */
  function leerEgresos(wb, out) {
    var nombre = 'Flujo.Costos.Fijos', f = filas(wb, nombre);
    if (!f) { out.faltan.push(nombre); return; }
    var ini = inicio(f, 'NRO', 'FECHA');
    for (var i = Math.max(ini, 0); i < f.length; i++) {
      var x = f[i], nro = txt(x[0]), clas = txt(x[14]).toUpperCase();
      if (!/^\d+$/.test(nro) || clas === 'ABONO COSTOS' || monto(x[2])) continue;   // los abonos ya vienen de Ingresos.Costos.Fijos
      var m = monto(x[3]), fe = fecha(x[1]);
      if (!m) continue;
      if (!fe) { out.problemas.push(nombre + ' fila ' + nro + ': fecha «' + txt(x[1]) + '» no válida'); continue; }
      var com = [];
      if (txt(x[8])) com.push('Mes correspondiente: ' + txt(x[8]) + (txt(x[9]) ? ' ' + txt(x[9]) : ''));
      if (txt(x[13])) com.push(txt(x[13]));
      out.egresos.push({ id: 'hoja-e-' + nro, datos: { fecha: fe, mes: fe.slice(0, 7), concepto: txt(x[5]), destinatario: txt(x[6]) === '-' ? '' : txt(x[6]),
        cuenta: txt(x[7]) === '-' ? '' : txt(x[7]), clasif: clas === 'COSTO FIJO' ? 'fijo' : 'variable', monto: m,
        estado: txt(x[10]).toUpperCase() === 'PAGADO' || !txt(x[10]) ? 'pagado' : 'presupuestado', comentario: com.join(' · '), fuente: 'hoja' } });
    }
  }

  window.IMPORTAR = {
    monto: monto, fecha: fecha,
    leerLibro: function (wb) {
      var out = { cpo: [], ingresos: [], egresos: [], resumen: [], faltan: [], problemas: [] };
      leerCpo(wb, 'Detalle.Semanal.SRL 2025', 'SRL', 2025, out);
      leerCpo(wb, 'Detalle.Semanal.SRL 2026', 'SRL', 2026, out);
      leerCpo(wb, 'Detalle.Semanal.UNIP', 'UNIPERSONAL', 2025, out);
      leerIngresos(wb, out);
      leerEgresos(wb, out);
      out.totIngresos = r2(out.ingresos.reduce(function (s, x) { return s + x.datos.monto; }, 0));
      out.totEgresos = r2(out.egresos.reduce(function (s, x) { return s + x.datos.monto; }, 0));
      return out;
    }
  };
})();

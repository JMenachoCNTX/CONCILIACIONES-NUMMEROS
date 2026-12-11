# CONCILIACIONES · NUMMEROS

## Para qué sirve
Sistema **interno** del equipo de CONTAX para las rendiciones de **MILTHAGOR S.R.L. (MTG)** ante Yango.
Reemplaza la hoja de Google Sheets «Reporte Central - MTG» (id `1IdWKI8wjKpboZWolntLX65EX8Z7dLpkcw_kS1K82iP4`).
Tres rendiciones:
1. **CPO semanal (Yango → MTG):** cada semana Yango deposita *pago a repartidores (CPO) + comisión de MTG + IVA*.
   Fórmula: comisión = CPO × 6 %; total = (CPO + comisión) ÷ (1 − 13 %); IVA = total − CPO − comisión.
   Comprobado con la hoja: SEM 52/2024 CPO 356.202,19 → 21.372,13 + 56.419,15 = 433.993,47.
   El CPO se trae de CONTROL; el equipo registra el depósito que llegó al banco y el sistema calcula la diferencia y el saldo acumulado.
2. **Pagos a repartidores:** cuánto se pagó, está enviado a pagar, pendiente/retenido y no habilitado, por semana (de CONTROL).
3. **Costos fijos (mensual):** Yango manda un monto fijo por mes; se registran los abonos, el presupuesto (desde la plantilla) y los pagos reales
   (costo fijo, variable o gasto extraordinario). Rendición: recibido − pagado = sobra o falta, con saldo acumulado.

## Cómo está armado
- `index.html` — página y estilos (marca NUMMEROS: Akshar + Century Gothic/Questrial, 6 verdes; menú oscuro como el Panel, decisión del 20/11/2026).
- `config.js` — versión (entero que sube de 1 en 1, igual que CONTROL), datos de los 4 proyectos de Firebase, puente, valores por defecto.
- `js/datos.js` — sesión, lectura de CONTROL, base propia, cálculo del CPO y **modo demostración** (`?demo` en la dirección: datos inventados en memoria).
- `js/app.js` — pantallas: Tablero, CPO semanal, Pagos a repartidores, Rendición mensual, Abonos de Yango, Pagos y gastos, Plantilla de costos, Ajustes, Bitácora.
- `firestore.rules` — reglas del proyecto propio. `marca/` — copia de `CONTROL-NUMMEROS/marca` (sin fotos de colaboración).
- Sin compilación: HTML/JS plano, Firebase compat 10.12 (gstatic), SheetJS 0.18.5 (cdnjs) para Excel.

## Dónde se guardan los datos
- **Propio: `conciliaciones-nummeros`** (creado el 11/12/2026 con info@contaxbolivia.com; Firestore en southamerica-east1; correo/contraseña activado con `firebase deploy --only auth`, porque la consola web pide verificación en 2 pasos) — `cpo/{AAAA-SS}` (anio, semana, empresa, cpo, fuente `control`|`manual`, `control` = foto del resumen de CONTROL, `abonos[]` {fecha, monto, codigo}, nota),
  `cfIngresos`, `cfEgresos` (mes AAAA-MM, concepto, destinatario, cuenta, clasif `fijo`|`variable`|`extraordinario`, estado `presupuestado`|`pagado`, fecha, monto, plantilla),
  `cfPlantilla`, `config/general` (comision, iva, montoFijoMensual, empresas), `bitacora` (no se edita ni borra).
  Mientras `firebaseConci` sea `null` en `config.js`, el sistema queda en **solo lectura** (aviso arriba).
- **Solo lectura:** `portal-nummeros/semanas` (consulta por `orden == año*100+semana`; ~650 lecturas por semana, solo al tocar «Traer semanas») y `control--nummeros/pagos` (últimas 60 planillas).
  Nunca escribe en CONTROL ni en el Portal. Si cambia la estructura de `semanas`, revisar `D.resumirSemanas` (ver `../INTEGRACION-NUCLEO-YANGO.md`).

## Cómo se entra
Igual que CONTROL: correo y contraseña del **Panel**; el puente (`admin_ctrl_sesion` de `NUMMEROS_CRM/PASARELA.gs`) entrega la llave
de las cuentas espejo. Mismo permiso que CONTROL (Panel → Usuarios → columna CONTROL).
Desde el **puente 68 (11/12/2026)** el puente crea la cuenta espejo también en `conciliaciones-nummeros` (`CTRL_PROYECTOS_OPC`, dentro de `try`). Detalle en `CAMBIO-PUENTE.md`.

## Cómo se publica
- GitHub Pages desde `main` (raíz): https://jmenachocntx.github.io/CONCILIACIONES-NUMMEROS/ (falta dominio propio).
- Reglas: `firebase deploy --only firestore:rules --project conciliaciones-nummeros` (guardar copia antes de cambiarlas).
- Subir `version` en `config.js` y el `?v=` de los scripts en `index.html` en cada cambio.

## Cuidados
- **Repositorio PÚBLICO:** nada de contraseñas, cuentas de servicio ni datos de clientes.
- Todo en español; montos en formato boliviano (1.234,56).
- **Importar historial (v3, Ajustes → solo admin):** `js/importar.js` lee el .xlsx descargado de la hoja (Detalle.Semanal.SRL 2025/2026 → `cpo` SRL; Detalle.Semanal.UNIP → `cpo` con id `AAAA-SS-UNIPERSONAL`; Ingresos.Costos.Fijos → `cfIngresos` `hoja-i-N`; Flujo.Costos.Fijos sin «ABONO COSTOS» → `cfEgresos` `hoja-e-N`, mes = mes de la fecha de pago). Id fijos: reimportar reemplaza. `fuente: 'hoja'` (no lo pisa «Traer semanas»). No toca semanas con depósitos registrados en el sistema. Se guarda en lotes (`D.guardarLote`, 1 línea de bitácora).
- El saldo acumulado del CPO va por empresa. El total del CPO no redondea la comisión antes de dividir (igual que la hoja).

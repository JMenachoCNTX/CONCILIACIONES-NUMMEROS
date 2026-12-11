# Cambio pendiente en el puente del Panel (PASARELA.gs)

**Estado:** aplicado el 11/12/2026 con el «sí» de Jhonny (puente versión 68, misma URL /exec). Respaldo: `NUMMEROS_CRM/respaldo-puente-67-2026-12-11.gs`.

## Qué
En `NUMMEROS_CRM/PASARELA.gs`, línea `var CTRL_PROYECTOS = ["control--nummeros", "portal-nummeros"];`
agregar el proyecto nuevo, de forma que si falla **no** afecte la entrada a CONTROL:

```js
var CTRL_PROYECTOS = ["control--nummeros", "portal-nummeros"];
var CTRL_PROYECTOS_OPC = ["conciliaciones-nummeros"]; // si falla, CONTROL sigue entrando igual
```
y en `ctrlSesion_` y `ctrlSync_`, después del `forEach` de `CTRL_PROYECTOS`:
```js
CTRL_PROYECTOS_OPC.forEach(function (p) { try { ctrlEspejo_(p, u.localId, correo, nombre, rol, llave, reponer); } catch (e) {} });
```

## Por qué
El puente crea la «cuenta espejo» (mismo correo, permiso `nm`/`rol`) en cada proyecto. Usa el token de la cuenta dueña
del script (`ScriptApp.getOAuthToken()`), así que el proyecto nuevo debe crearse con la misma cuenta (info@contaxbolivia.com).

## Antes de publicar
1. Copia del código actual del puente (`respaldo-puente-NN-fecha.gs`).
2. Habilitar en `conciliaciones-nummeros`: Authentication → Correo/contraseña, y Firestore.
3. Nueva implementación del Apps Script **con la misma URL /exec**.

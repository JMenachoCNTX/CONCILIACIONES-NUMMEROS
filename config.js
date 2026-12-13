/* ══════════════════════════════════════════════════════════
   CONCILIACIONES · NUMMEROS — configuración
   Los datos de Firebase NO son secretos: Google los diseñó para ir
   en la página. La seguridad la dan las reglas (firestore.rules).
   ══════════════════════════════════════════════════════════ */
window.CONCI = {
  version: '4',

  /* Proyecto propio de CONCILIACIONES (CPO, abonos, costos fijos).
     Mientras sea null, el sistema funciona en «solo lectura»: muestra lo que viene de CONTROL
     pero no guarda nada. Se completa al crear el proyecto «conciliaciones-nummeros». */
  firebaseConci: {
    apiKey: 'AIzaSyDXokojR_dT8O_d32GVmLz4CRr-Jmchsy8',
    authDomain: 'conciliaciones-nummeros.firebaseapp.com',
    projectId: 'conciliaciones-nummeros',
    storageBucket: 'conciliaciones-nummeros.firebasestorage.app',
    messagingSenderId: '1025135849473',
    appId: '1:1025135849473:web:5d1da78e43860be87b9000'
  },

  /* CONTROL (planillas de pago y bitácora) — solo lectura */
  firebaseControl: {
    apiKey: 'AIzaSyCtMUF21_dROzI4HBBlR-eB1-JKED36PrA',
    authDomain: 'control--nummeros.firebaseapp.com',
    projectId: 'control--nummeros',
    storageBucket: 'control--nummeros.firebasestorage.app',
    messagingSenderId: '849078323735',
    appId: '1:849078323735:web:e1cec4f2ca846097ce6a52'
  },

  /* Portal de repartidores: aquí viven las «semanas» que escribe CONTROL — solo lectura */
  firebasePortal: {
    apiKey: 'AIzaSyBh_NxhM5h6x--ZwxwoUCYf0yhW7Mt9k_A',
    authDomain: 'portal-nummeros.firebaseapp.com',
    projectId: 'portal-nummeros',
    storageBucket: 'portal-nummeros.firebasestorage.app',
    messagingSenderId: '924886635369',
    appId: '1:924886635369:web:48f940d324d4dfb518e3f8'
  },

  /* PANEL NUMMEROS: fuente de usuarios. Se entra con el mismo correo y contraseña del Panel. */
  firebasePanel: {
    apiKey: 'AIzaSyBPUgVMi3IQCow6pJiQwaC-WsH_mMf_arI',
    authDomain: 'crm-contax.firebaseapp.com',
    projectId: 'crm-contax',
    storageBucket: 'crm-contax.firebasestorage.app',
    messagingSenderId: '954647268749',
    appId: '1:954647268749:web:247ec1c576ddd2a50181c4'
  },
  panelUrl: 'https://nummerospanel.contaxbolivia.com',
  controlUrl: 'https://nummeroscontrol.contaxbolivia.com',
  /* Puente seguro (Apps Script del Panel): entrega la llave de las cuentas espejo */
  puenteUrl: 'https://script.google.com/macros/s/AKfycbz5vQn78Hmcw_NwIIg0c33WEsmrXrYRgARwlmrJqOjM_h-yz-whXbAeoaqWCdI_3TqK2A/exec',

  /* Valores por defecto (se pueden cambiar en Ajustes) */
  porDefecto: {
    comision: 6,          // % de comisión de MTG sobre el CPO
    iva: 13,              // % de IVA (va «dentro» del total: total = (CPO + comisión) / 0,87)
    montoFijoMensual: 0,  // lo que Yango manda cada mes para costos fijos
    empresas: ['SRL', 'UNIPERSONAL']
  }
};

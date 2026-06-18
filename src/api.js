// Comunicacion con Google Apps Script (Google Sheets como base de datos).
//
// Importante sobre el navegador (CORS):
//  - Las peticiones POST se envian con Content-Type "text/plain" a proposito.
//    Asi el navegador NO hace una peticion previa (preflight) que Apps Script
//    no sabe responder. Apps Script igual lee el cuerpo como JSON.

const API_URL = import.meta.env.VITE_API_URL;
const API_TOKEN = import.meta.env.VITE_API_TOKEN;

function asegurarConfig() {
  if (!API_URL || !API_TOKEN) {
    throw new Error(
      'Falta configurar la app. Crea un archivo ".env" con VITE_API_URL y VITE_API_TOKEN.'
    );
  }
}

async function get(action) {
  asegurarConfig();
  const url = `${API_URL}?action=${encodeURIComponent(action)}&token=${encodeURIComponent(API_TOKEN)}`;
  const res = await fetch(url, { method: 'GET', redirect: 'follow' });
  const data = await res.json();
  if (!data.ok) throw new Error(data.error || 'Error desconocido');
  return data;
}

async function post(action, payload = {}) {
  asegurarConfig();
  const body = JSON.stringify({ action, token: API_TOKEN, ...payload });
  const res = await fetch(API_URL, {
    method: 'POST',
    redirect: 'follow',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body
  });
  const data = await res.json();
  if (!data.ok) throw new Error(data.error || 'Error desconocido');
  return data;
}

export const api = {
  // Lecturas
  obtenerProductos: () => get('productos').then((d) => d.productos),
  obtenerMovimientos: () => get('movimientos').then((d) => d.movimientos),
  obtenerResumen: () => get('resumen').then((d) => d.resumen),
  probarConexion: () => get('ping'),

  // Escrituras
  crearProducto: (datos) => post('crearProducto', datos).then((d) => d.producto),
  editarProducto: (datos) => post('editarProducto', datos).then((d) => d.producto),
  desactivarProducto: (id) => post('desactivarProducto', { id }).then((d) => d.producto),
  registrarVenta: (datos) => post('registrarVenta', datos).then((d) => d.resultado),
  agregarStock: (datos) => post('agregarStock', datos).then((d) => d.resultado)
};

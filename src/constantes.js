export const CATEGORIAS = ['Cheerleaders', 'Danza', 'Fútbol'];

export const SUBCATEGORIAS_FUTBOL = [
  'Niño',
  'Niña',
  'Arquero',
  'Balón',
  'Equipo personalizado',
  'Otros'
];

export const ESTADOS = {
  agotado: { etiqueta: 'Agotado', clase: 'estado-agotado' },
  pocas: { etiqueta: 'Pocas unidades', clase: 'estado-pocas' },
  disponible: { etiqueta: 'Disponible', clase: 'estado-disponible' }
};

export function formatearPrecio(valor) {
  const numero = Number(valor) || 0;
  return numero.toLocaleString('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0
  });
}

export function formatearFecha(iso) {
  if (!iso) return '';
  const fecha = new Date(iso);
  if (isNaN(fecha.getTime())) return String(iso);
  return fecha.toLocaleString('es-CL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Genera y descarga un archivo CSV a partir de los productos actuales.

function escapar(valor) {
  const texto = String(valor ?? '');
  if (/[",\n;]/.test(texto)) {
    return '"' + texto.replace(/"/g, '""') + '"';
  }
  return texto;
}

export function exportarProductosCSV(productos) {
  const encabezados = [
    'Nombre',
    'Categoria',
    'Subcategoria',
    'Precio',
    'Color',
    'Stock',
    'Stock total',
    'Estado'
  ];

  const filas = [];
  productos.forEach((p) => {
    const colores = p.colores && p.colores.length ? p.colores : [{ color: '', stock: '' }];
    colores.forEach((c) => {
      filas.push([
        p.nombre,
        p.categoria,
        p.subcategoria,
        p.precio,
        c.color,
        c.stock,
        p.stockTotal,
        p.estado
      ]);
    });
  });

  const lineas = [encabezados, ...filas]
    .map((fila) => fila.map(escapar).join(','))
    .join('\n');

  // BOM para que Excel abra bien los acentos
  const contenido = '\uFEFF' + lineas;
  const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const fecha = new Date().toISOString().slice(0, 10);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = `inventario-medalleros-${fecha}.csv`;
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  URL.revokeObjectURL(url);
}

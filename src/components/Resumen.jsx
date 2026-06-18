import { formatearPrecio } from '../constantes.js';

export default function Resumen({ resumen, cargando }) {
  const tarjetas = [
    { etiqueta: 'Medalleros', valor: resumen?.totalProductos ?? 0, icono: '🏅' },
    { etiqueta: 'Unidades en total', valor: resumen?.totalUnidades ?? 0, icono: '📦' },
    { etiqueta: 'Pocas unidades', valor: resumen?.productosPocoStock ?? 0, icono: '⚠️', clase: 'tarjeta-aviso' },
    { etiqueta: 'Agotados', valor: resumen?.productosAgotados ?? 0, icono: '🚫', clase: 'tarjeta-alerta' },
    {
      etiqueta: 'Valor del inventario',
      valor: formatearPrecio(resumen?.valorTotalInventario ?? 0),
      icono: '💰',
      ancho: true
    }
  ];

  return (
    <section className="resumen">
      {tarjetas.map((t) => (
        <div key={t.etiqueta} className={`tarjeta-resumen ${t.clase || ''} ${t.ancho ? 'ancha' : ''}`}>
          <span className="icono-resumen">{t.icono}</span>
          <span className="valor-resumen">{cargando ? '…' : t.valor}</span>
          <span className="etiqueta-resumen">{t.etiqueta}</span>
        </div>
      ))}
    </section>
  );
}

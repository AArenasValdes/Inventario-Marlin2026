import { formatearFecha } from '../constantes.js';

const ETIQUETAS_TIPO = {
  venta: { texto: 'Venta', clase: 'mov-venta', signo: '−' },
  reposicion: { texto: 'Reposición', clase: 'mov-reposicion', signo: '+' },
  ajuste: { texto: 'Ajuste', clase: 'mov-ajuste', signo: '=' }
};

export default function Movimientos({ movimientos, cargando }) {
  if (cargando) {
    return <p className="estado-vacio">Cargando movimientos…</p>;
  }
  if (!movimientos || movimientos.length === 0) {
    return <p className="estado-vacio">Todavía no hay movimientos registrados.</p>;
  }

  return (
    <ul className="lista-movimientos">
      {movimientos.map((m) => {
        const tipo = ETIQUETAS_TIPO[m.tipo] || { texto: m.tipo, clase: '', signo: '' };
        return (
          <li key={m.id} className="item-movimiento">
            <div className="mov-info">
              <span className="mov-producto">{m.productoNombre}</span>
              <span className="mov-detalle">
                {m.color} · {formatearFecha(m.fecha)}
                {m.nota ? ` · ${m.nota}` : ''}
              </span>
            </div>
            <div className={`mov-cantidad ${tipo.clase}`}>
              <span className="mov-tipo">{tipo.texto}</span>
              <span className="mov-numero">
                {tipo.signo}
                {m.cantidad}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

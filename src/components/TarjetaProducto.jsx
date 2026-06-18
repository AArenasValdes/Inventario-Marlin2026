import { ESTADOS, formatearPrecio } from '../constantes.js';

export default function TarjetaProducto({ producto, onVender, onAgregarStock, onEditar, onEliminar }) {
  const estado = ESTADOS[producto.estado] || ESTADOS.disponible;

  return (
    <article className="tarjeta-producto">
      <div className="tarjeta-cabecera">
        <div>
          <h3>{producto.nombre}</h3>
          <p className="ruta-categoria">
            {producto.categoria}
            {producto.subcategoria ? ` › ${producto.subcategoria}` : ''}
          </p>
        </div>
        <span className={`etiqueta-estado ${estado.clase}`}>{estado.etiqueta}</span>
      </div>

      <div className="tarjeta-precio-stock">
        <span className="precio">{formatearPrecio(producto.precio)}</span>
        <span className="stock-total">{producto.stockTotal} en total</span>
      </div>

      <div className="colores">
        {producto.colores && producto.colores.length > 0 ? (
          producto.colores.map((c) => (
            <span key={c.id || c.color} className={`pildora-color ${c.stock <= 0 ? 'sin-stock' : ''}`}>
              {c.color}: <strong>{c.stock}</strong>
            </span>
          ))
        ) : (
          <span className="sin-colores">Sin colores registrados</span>
        )}
      </div>

      <div className="acciones-producto">
        <button className="boton boton-principal" onClick={() => onVender(producto)}>
          Registrar venta
        </button>
        <button className="boton boton-secundario" onClick={() => onAgregarStock(producto)}>
          Agregar stock
        </button>
      </div>
      <div className="acciones-producto secundarias">
        <button className="boton boton-texto" onClick={() => onEditar(producto)}>
          Editar
        </button>
        <button className="boton boton-texto peligro" onClick={() => onEliminar(producto)}>
          Quitar
        </button>
      </div>
    </article>
  );
}

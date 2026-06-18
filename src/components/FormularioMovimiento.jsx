import { useState } from 'react';

// modo: "venta" | "stock"
export default function FormularioMovimiento({ producto, modo, onGuardar, onCancelar, guardando }) {
  const esVenta = modo === 'venta';
  const colores = producto.colores || [];

  const [color, setColor] = useState(colores[0]?.color || '');
  const [colorNuevo, setColorNuevo] = useState('');
  const [cantidad, setCantidad] = useState('');
  const [nota, setNota] = useState('');
  const [error, setError] = useState('');

  const colorSeleccionado = colores.find((c) => c.color === color);
  const stockDisponible = colorSeleccionado ? colorSeleccionado.stock : 0;
  const usandoColorNuevo = !esVenta && color === '__nuevo__';

  function enviar(e) {
    e.preventDefault();
    setError('');

    const colorFinal = usandoColorNuevo ? colorNuevo.trim() : color;
    const cantidadNum = Number(cantidad);

    if (!colorFinal) return setError('Selecciona o escribe un color.');
    if (!cantidadNum || cantidadNum <= 0) return setError('Escribe una cantidad mayor a 0.');
    if (esVenta && cantidadNum > stockDisponible) {
      return setError(`Solo hay ${stockDisponible} unidades de ese color.`);
    }

    onGuardar({
      productoId: producto.id,
      color: colorFinal,
      cantidad: cantidadNum,
      nota: nota.trim()
    });
  }

  return (
    <form className="formulario" onSubmit={enviar}>
      <p className="nombre-producto-modal">{producto.nombre}</p>

      <label>
        Color
        <select value={color} onChange={(e) => setColor(e.target.value)}>
          {colores.length === 0 && <option value="">Sin colores</option>}
          {colores.map((c) => (
            <option key={c.id || c.color} value={c.color}>
              {c.color} ({c.stock} disponibles)
            </option>
          ))}
          {!esVenta && <option value="__nuevo__">+ Color nuevo…</option>}
        </select>
      </label>

      {usandoColorNuevo && (
        <label>
          Nombre del color nuevo
          <input
            type="text"
            value={colorNuevo}
            onChange={(e) => setColorNuevo(e.target.value)}
            placeholder="Ej: Dorado"
          />
        </label>
      )}

      {esVenta && colorSeleccionado && (
        <p className="aviso-stock">Disponibles de este color: <strong>{stockDisponible}</strong></p>
      )}

      <label>
        Cantidad
        <input
          type="number"
          min="1"
          inputMode="numeric"
          value={cantidad}
          onChange={(e) => setCantidad(e.target.value)}
          placeholder="Ej: 1"
          autoFocus
        />
      </label>

      <label>
        Nota (opcional)
        <input
          type="text"
          value={nota}
          onChange={(e) => setNota(e.target.value)}
          placeholder={esVenta ? 'Ej: venta feria' : 'Ej: nueva producción'}
        />
      </label>

      {error && <p className="mensaje-error">{error}</p>}

      <div className="acciones-formulario">
        <button type="button" className="boton boton-secundario" onClick={onCancelar}>
          Cancelar
        </button>
        <button type="submit" className="boton boton-principal" disabled={guardando}>
          {guardando ? 'Guardando…' : esVenta ? 'Confirmar venta' : 'Agregar stock'}
        </button>
      </div>
    </form>
  );
}

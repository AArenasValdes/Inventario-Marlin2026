import { useState } from 'react';
import { CATEGORIAS, SUBCATEGORIAS_FUTBOL } from '../constantes.js';

export default function FormularioProducto({ producto, onGuardar, onCancelar, guardando }) {
  const esEdicion = Boolean(producto);

  const [nombre, setNombre] = useState(producto?.nombre || '');
  const [categoria, setCategoria] = useState(producto?.categoria || CATEGORIAS[0]);
  const [subcategoria, setSubcategoria] = useState(producto?.subcategoria || '');
  const [precio, setPrecio] = useState(producto?.precio ?? '');
  const [colores, setColores] = useState(
    producto?.colores?.length
      ? producto.colores.map((c) => ({ color: c.color, stock: c.stock }))
      : [{ color: '', stock: '' }]
  );
  const [error, setError] = useState('');

  function cambiarColor(indice, campo, valor) {
    setColores((prev) =>
      prev.map((c, i) => (i === indice ? { ...c, [campo]: valor } : c))
    );
  }

  function agregarFilaColor() {
    setColores((prev) => [...prev, { color: '', stock: '' }]);
  }

  function quitarFilaColor(indice) {
    setColores((prev) => prev.filter((_, i) => i !== indice));
  }

  function enviar(e) {
    e.preventDefault();
    setError('');
    if (!nombre.trim()) return setError('Escribe el nombre del medallero.');
    if (precio === '' || Number(precio) < 0) return setError('Escribe un precio válido.');

    const coloresLimpios = colores
      .filter((c) => c.color.trim() !== '')
      .map((c) => ({ color: c.color.trim(), stock: Number(c.stock) || 0 }));

    onGuardar({
      ...(esEdicion ? { id: producto.id } : {}),
      nombre: nombre.trim(),
      categoria,
      subcategoria: categoria === 'Fútbol' ? subcategoria : '',
      precio: Number(precio),
      colores: coloresLimpios
    });
  }

  return (
    <form className="formulario" onSubmit={enviar}>
      <label>
        Nombre del medallero
        <input
          type="text"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Ej: Medallero Soccer Niña"
          autoFocus
        />
      </label>

      <label>
        Categoría
        <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
          {CATEGORIAS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>

      {categoria === 'Fútbol' && (
        <label>
          Tipo de fútbol
          <select value={subcategoria} onChange={(e) => setSubcategoria(e.target.value)}>
            <option value="">Selecciona…</option>
            {SUBCATEGORIAS_FUTBOL.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      )}

      <label>
        Precio
        <input
          type="number"
          min="0"
          inputMode="numeric"
          value={precio}
          onChange={(e) => setPrecio(e.target.value)}
          placeholder="Ej: 45000"
        />
      </label>

      <div className="bloque-colores">
        <span className="titulo-bloque">Colores y cantidad</span>
        {colores.map((c, i) => (
          <div key={i} className="fila-color">
            <input
              type="text"
              placeholder="Color"
              value={c.color}
              onChange={(e) => cambiarColor(i, 'color', e.target.value)}
            />
            <input
              type="number"
              min="0"
              inputMode="numeric"
              placeholder="Cantidad"
              value={c.stock}
              onChange={(e) => cambiarColor(i, 'stock', e.target.value)}
            />
            {colores.length > 1 && (
              <button
                type="button"
                className="boton-quitar-color"
                onClick={() => quitarFilaColor(i)}
                aria-label="Quitar color"
              >
                ✕
              </button>
            )}
          </div>
        ))}
        <button type="button" className="boton boton-texto" onClick={agregarFilaColor}>
          + Agregar otro color
        </button>
      </div>

      {error && <p className="mensaje-error">{error}</p>}

      <div className="acciones-formulario">
        <button type="button" className="boton boton-secundario" onClick={onCancelar}>
          Cancelar
        </button>
        <button type="submit" className="boton boton-principal" disabled={guardando}>
          {guardando ? 'Guardando…' : 'Guardar'}
        </button>
      </div>
    </form>
  );
}

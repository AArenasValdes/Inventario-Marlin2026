import { CATEGORIAS, SUBCATEGORIAS_FUTBOL } from '../constantes.js';

export default function Filtros({
  categoria,
  setCategoria,
  subcategoria,
  setSubcategoria,
  busqueda,
  setBusqueda
}) {
  return (
    <div className="filtros">
      <input
        className="buscador"
        type="search"
        placeholder="Buscar medallero…"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />

      <div className="chips">
        <button
          className={`chip ${categoria === 'todas' ? 'activo' : ''}`}
          onClick={() => {
            setCategoria('todas');
            setSubcategoria('todas');
          }}
        >
          Todas
        </button>
        {CATEGORIAS.map((c) => (
          <button
            key={c}
            className={`chip ${categoria === c ? 'activo' : ''}`}
            onClick={() => {
              setCategoria(c);
              setSubcategoria('todas');
            }}
          >
            {c}
          </button>
        ))}
      </div>

      {categoria === 'Fútbol' && (
        <div className="chips chips-sub">
          <button
            className={`chip chip-sub ${subcategoria === 'todas' ? 'activo' : ''}`}
            onClick={() => setSubcategoria('todas')}
          >
            Todas
          </button>
          {SUBCATEGORIAS_FUTBOL.map((s) => (
            <button
              key={s}
              className={`chip chip-sub ${subcategoria === s ? 'activo' : ''}`}
              onClick={() => setSubcategoria(s)}
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

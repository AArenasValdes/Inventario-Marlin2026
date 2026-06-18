import { useEffect, useMemo, useState } from 'react';
import { api } from './api.js';
import Resumen from './components/Resumen.jsx';
import Filtros from './components/Filtros.jsx';
import TarjetaProducto from './components/TarjetaProducto.jsx';
import Movimientos from './components/Movimientos.jsx';
import Modal from './components/Modal.jsx';
import FormularioProducto from './components/FormularioProducto.jsx';
import FormularioMovimiento from './components/FormularioMovimiento.jsx';
import { exportarProductosCSV } from './utils/csv.js';

export default function App() {
  const [vista, setVista] = useState('inicio'); // inicio | productos | movimientos
  const [productos, setProductos] = useState([]);
  const [resumen, setResumen] = useState(null);
  const [movimientos, setMovimientos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');

  // Filtros
  const [categoria, setCategoria] = useState('todas');
  const [subcategoria, setSubcategoria] = useState('todas');
  const [busqueda, setBusqueda] = useState('');

  // Modales
  const [modal, setModal] = useState(null); // { tipo, producto }
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState(null); // { texto, tipo }

  async function cargarTodo() {
    setCargando(true);
    setErrorCarga('');
    try {
      const [prods, res, movs] = await Promise.all([
        api.obtenerProductos(),
        api.obtenerResumen(),
        api.obtenerMovimientos()
      ]);
      setProductos(prods);
      setResumen(res);
      setMovimientos(movs);
    } catch (err) {
      setErrorCarga(err.message);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarTodo();
  }, []);

  function mostrarAviso(texto, tipo = 'exito') {
    setAviso({ texto, tipo });
    setTimeout(() => setAviso(null), 3500);
  }

  const productosFiltrados = useMemo(() => {
    return productos.filter((p) => {
      if (categoria !== 'todas' && p.categoria !== categoria) return false;
      if (categoria === 'Fútbol' && subcategoria !== 'todas' && p.subcategoria !== subcategoria) {
        return false;
      }
      if (busqueda.trim()) {
        const texto = busqueda.trim().toLowerCase();
        if (!p.nombre.toLowerCase().includes(texto)) return false;
      }
      return true;
    });
  }, [productos, categoria, subcategoria, busqueda]);

  // ---------- Acciones ----------

  async function guardarProducto(datos) {
    setGuardando(true);
    try {
      if (datos.id) {
        await api.editarProducto(datos);
        mostrarAviso('Medallero actualizado.');
      } else {
        await api.crearProducto(datos);
        mostrarAviso('Medallero agregado.');
      }
      setModal(null);
      await cargarTodo();
    } catch (err) {
      mostrarAviso(err.message, 'error');
    } finally {
      setGuardando(false);
    }
  }

  async function registrarVenta(datos) {
    setGuardando(true);
    try {
      await api.registrarVenta(datos);
      mostrarAviso('Venta registrada.');
      setModal(null);
      await cargarTodo();
    } catch (err) {
      mostrarAviso(err.message, 'error');
    } finally {
      setGuardando(false);
    }
  }

  async function agregarStock(datos) {
    setGuardando(true);
    try {
      await api.agregarStock(datos);
      mostrarAviso('Stock agregado.');
      setModal(null);
      await cargarTodo();
    } catch (err) {
      mostrarAviso(err.message, 'error');
    } finally {
      setGuardando(false);
    }
  }

  async function eliminarProducto(producto) {
    const ok = window.confirm(`¿Quitar "${producto.nombre}" del listado? Podrás volver a agregarlo después.`);
    if (!ok) return;
    try {
      await api.desactivarProducto(producto.id);
      mostrarAviso('Medallero quitado del listado.');
      await cargarTodo();
    } catch (err) {
      mostrarAviso(err.message, 'error');
    }
  }

  function exportar() {
    if (productos.length === 0) {
      mostrarAviso('No hay datos para exportar.', 'error');
      return;
    }
    exportarProductosCSV(productos);
    mostrarAviso('Archivo descargado.');
  }

  // ---------- Render ----------

  return (
    <div className="app">
      <header className="cabecera">
        <h1>Inventario de Medalleros</h1>
        <button className="boton boton-recargar" onClick={cargarTodo} disabled={cargando} aria-label="Actualizar">
          ⟳
        </button>
      </header>

      <nav className="navegacion">
        <button className={vista === 'inicio' ? 'activo' : ''} onClick={() => setVista('inicio')}>
          Inicio
        </button>
        <button className={vista === 'productos' ? 'activo' : ''} onClick={() => setVista('productos')}>
          Medalleros
        </button>
        <button className={vista === 'movimientos' ? 'activo' : ''} onClick={() => setVista('movimientos')}>
          Movimientos
        </button>
      </nav>

      <main className="contenido">
        {errorCarga && (
          <div className="banner-error">
            <p>{errorCarga}</p>
            <button className="boton boton-secundario" onClick={cargarTodo}>
              Reintentar
            </button>
          </div>
        )}

        {vista === 'inicio' && (
          <>
            <Resumen resumen={resumen} cargando={cargando} />
            <div className="acciones-rapidas">
              <button className="boton boton-principal grande" onClick={() => setModal({ tipo: 'crear' })}>
                + Agregar medallero
              </button>
              <button className="boton boton-secundario grande" onClick={exportar}>
                Exportar a Excel (CSV)
              </button>
            </div>
            <h2 className="titulo-seccion">Listado rápido</h2>
            {cargando ? (
              <p className="estado-vacio">Cargando…</p>
            ) : productos.length === 0 ? (
              <p className="estado-vacio">Aún no tienes medalleros. Agrega el primero.</p>
            ) : (
              <div className="grilla-productos">
                {productos.slice(0, 4).map((p) => (
                  <TarjetaProducto
                    key={p.id}
                    producto={p}
                    onVender={(prod) => setModal({ tipo: 'venta', producto: prod })}
                    onAgregarStock={(prod) => setModal({ tipo: 'stock', producto: prod })}
                    onEditar={(prod) => setModal({ tipo: 'editar', producto: prod })}
                    onEliminar={eliminarProducto}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {vista === 'productos' && (
          <>
            <div className="barra-superior">
              <button className="boton boton-principal" onClick={() => setModal({ tipo: 'crear' })}>
                + Agregar
              </button>
              <button className="boton boton-secundario" onClick={exportar}>
                Exportar CSV
              </button>
            </div>
            <Filtros
              categoria={categoria}
              setCategoria={setCategoria}
              subcategoria={subcategoria}
              setSubcategoria={setSubcategoria}
              busqueda={busqueda}
              setBusqueda={setBusqueda}
            />
            {cargando ? (
              <p className="estado-vacio">Cargando medalleros…</p>
            ) : productosFiltrados.length === 0 ? (
              <p className="estado-vacio">No hay medalleros con estos filtros.</p>
            ) : (
              <div className="grilla-productos">
                {productosFiltrados.map((p) => (
                  <TarjetaProducto
                    key={p.id}
                    producto={p}
                    onVender={(prod) => setModal({ tipo: 'venta', producto: prod })}
                    onAgregarStock={(prod) => setModal({ tipo: 'stock', producto: prod })}
                    onEditar={(prod) => setModal({ tipo: 'editar', producto: prod })}
                    onEliminar={eliminarProducto}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {vista === 'movimientos' && (
          <>
            <h2 className="titulo-seccion">Historial de movimientos</h2>
            <Movimientos movimientos={movimientos} cargando={cargando} />
          </>
        )}
      </main>

      {aviso && <div className={`aviso aviso-${aviso.tipo}`}>{aviso.texto}</div>}

      {modal?.tipo === 'crear' && (
        <Modal titulo="Agregar medallero" onCerrar={() => setModal(null)}>
          <FormularioProducto onGuardar={guardarProducto} onCancelar={() => setModal(null)} guardando={guardando} />
        </Modal>
      )}

      {modal?.tipo === 'editar' && (
        <Modal titulo="Editar medallero" onCerrar={() => setModal(null)}>
          <FormularioProducto
            producto={modal.producto}
            onGuardar={guardarProducto}
            onCancelar={() => setModal(null)}
            guardando={guardando}
          />
        </Modal>
      )}

      {modal?.tipo === 'venta' && (
        <Modal titulo="Registrar venta" onCerrar={() => setModal(null)}>
          <FormularioMovimiento
            producto={modal.producto}
            modo="venta"
            onGuardar={registrarVenta}
            onCancelar={() => setModal(null)}
            guardando={guardando}
          />
        </Modal>
      )}

      {modal?.tipo === 'stock' && (
        <Modal titulo="Agregar stock" onCerrar={() => setModal(null)}>
          <FormularioMovimiento
            producto={modal.producto}
            modo="stock"
            onGuardar={agregarStock}
            onCancelar={() => setModal(null)}
            guardando={guardando}
          />
        </Modal>
      )}
    </div>
  );
}

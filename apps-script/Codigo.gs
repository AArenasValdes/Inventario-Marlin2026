/**
 * Inventario de Medalleros - API (Google Apps Script)
 * ---------------------------------------------------
 * Esta API usa Google Sheets como base de datos.
 *
 * Hojas necesarias (con encabezados EXACTOS en la fila 1):
 *
 *  Productos:     id | nombre | categoria | subcategoria | precio | activo | createdAt | updatedAt
 *  ColoresStock:  id | productoId | color | stock | updatedAt
 *  Movimientos:   id | productoId | productoNombre | tipo | color | cantidad | fecha | nota
 *
 * Seguridad:
 *  - Configura un token en: Configuracion del proyecto > Propiedades del script
 *    Propiedad: TOKEN   Valor: (un texto secreto, ej: marlin-2026-xyz)
 *  - El frontend debe enviar ese mismo token en cada peticion.
 *
 * Como funciona la API (Apps Script solo soporta GET y POST):
 *  GET  ?action=productos&token=...      -> lista productos con colores y stock
 *  GET  ?action=movimientos&token=...    -> lista de movimientos
 *  GET  ?action=resumen&token=...        -> resumen del inventario
 *  POST { action, token, ...datos }      -> crear/editar/desactivar/venta/stock
 *       actions POST:
 *         crearProducto, editarProducto, desactivarProducto,
 *         registrarVenta, agregarStock
 */

// ===================== CONFIGURACION =====================

var HOJA_PRODUCTOS = 'Productos';
var HOJA_COLORES = 'ColoresStock';
var HOJA_MOVIMIENTOS = 'Movimientos';

var UMBRAL_POCO_STOCK = 3; // <= 3 => "pocas unidades"

// ===================== ENTRADAS HTTP =====================

function doGet(e) {
  try {
    var params = (e && e.parameter) ? e.parameter : {};
    validarToken(params.token);

    var action = params.action || '';

    switch (action) {
      case 'productos':
        return responder({ ok: true, productos: listarProductos() });
      case 'movimientos':
        return responder({ ok: true, movimientos: listarMovimientos() });
      case 'resumen':
        return responder({ ok: true, resumen: calcularResumen() });
      case 'ping':
        return responder({ ok: true, mensaje: 'API funcionando' });
      default:
        return responder({ ok: false, error: 'Accion no reconocida: ' + action });
    }
  } catch (err) {
    return responder({ ok: false, error: String(err.message || err) });
  }
}

function doPost(e) {
  try {
    var body = {};
    if (e && e.postData && e.postData.contents) {
      body = JSON.parse(e.postData.contents);
    }
    validarToken(body.token);

    var action = body.action || '';

    switch (action) {
      case 'crearProducto':
        return responder({ ok: true, producto: crearProducto(body) });
      case 'editarProducto':
        return responder({ ok: true, producto: editarProducto(body) });
      case 'desactivarProducto':
        return responder({ ok: true, producto: desactivarProducto(body) });
      case 'registrarVenta':
        return responder({ ok: true, resultado: registrarMovimientoStock(body, 'venta') });
      case 'agregarStock':
        return responder({ ok: true, resultado: registrarMovimientoStock(body, 'reposicion') });
      case 'ajustarStock':
        return responder({ ok: true, resultado: registrarMovimientoStock(body, 'ajuste') });
      default:
        return responder({ ok: false, error: 'Accion no reconocida: ' + action });
    }
  } catch (err) {
    return responder({ ok: false, error: String(err.message || err) });
  }
}

// ===================== SEGURIDAD =====================

function validarToken(token) {
  var props = PropertiesService.getScriptProperties();
  var tokenReal = props.getProperty('TOKEN') || props.getProperty('token');
  if (!tokenReal) {
    throw new Error('Falta configurar el TOKEN en Propiedades del script.');
  }
  if (!token || String(token) !== String(tokenReal)) {
    throw new Error('No autorizado: token invalido.');
  }
}

/**
 * DIAGNOSTICO: ejecuta esta funcion desde el editor de Apps Script
 * (elige "verTokenGuardado" arriba y presiona Ejecutar) y mira el
 * registro de ejecucion. Te dira si el TOKEN esta bien guardado.
 */
function verTokenGuardado() {
  var props = PropertiesService.getScriptProperties().getProperties();
  var nombres = Object.keys(props);
  Logger.log('Propiedades encontradas: ' + JSON.stringify(nombres));
  Logger.log('Valor de TOKEN: ' + JSON.stringify(props['TOKEN']));
  if (!props['TOKEN']) {
    Logger.log('>> NO existe una propiedad llamada exactamente "TOKEN".');
    Logger.log('>> Revisa que no tenga espacios ni este en minusculas (token).');
  }
}

// ===================== UTILIDADES =====================

function responder(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function hoja(nombre) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(nombre);
  if (!sh) {
    throw new Error('No existe la hoja "' + nombre + '". Crea la hoja con sus encabezados.');
  }
  return sh;
}

function leerTabla(nombreHoja) {
  var sh = hoja(nombreHoja);
  var rango = sh.getDataRange().getValues();
  if (rango.length < 1) return { encabezados: [], filas: [] };
  var encabezados = rango[0].map(function (h) { return String(h).trim(); });
  var filas = [];
  for (var i = 1; i < rango.length; i++) {
    var fila = rango[i];
    // Saltar filas totalmente vacias
    var vacia = fila.every(function (c) { return c === '' || c === null; });
    if (vacia) continue;
    var obj = {};
    for (var j = 0; j < encabezados.length; j++) {
      obj[encabezados[j]] = fila[j];
    }
    obj.__fila = i + 1; // numero de fila real en la hoja (1-based)
    filas.push(obj);
  }
  return { encabezados: encabezados, filas: filas };
}

function nuevoId() {
  return Utilities.getUuid();
}

function ahoraISO() {
  return new Date().toISOString();
}

function aNumero(v) {
  var n = Number(v);
  return isNaN(n) ? 0 : n;
}

function esVerdadero(v) {
  if (v === true) return true;
  var s = String(v).trim().toLowerCase();
  return s === 'true' || s === 'si' || s === 'sí' || s === '1' || s === 'verdadero';
}

function calcularEstado(stockTotal) {
  if (stockTotal <= 0) return 'agotado';
  if (stockTotal <= UMBRAL_POCO_STOCK) return 'pocas';
  return 'disponible';
}

// ===================== LECTURA =====================

function listarProductos() {
  var productosTabla = leerTabla(HOJA_PRODUCTOS);
  var coloresTabla = leerTabla(HOJA_COLORES);

  // Agrupar colores por productoId
  var coloresPorProducto = {};
  coloresTabla.filas.forEach(function (c) {
    var pid = String(c.productoId);
    if (!coloresPorProducto[pid]) coloresPorProducto[pid] = [];
    coloresPorProducto[pid].push({
      id: String(c.id),
      color: String(c.color),
      stock: aNumero(c.stock),
      updatedAt: c.updatedAt ? String(c.updatedAt) : ''
    });
  });

  var resultado = [];
  productosTabla.filas.forEach(function (p) {
    var activo = esVerdadero(p.activo);
    if (!activo) return; // solo productos activos
    var pid = String(p.id);
    var colores = coloresPorProducto[pid] || [];
    var stockTotal = colores.reduce(function (acc, c) { return acc + c.stock; }, 0);
    resultado.push({
      id: pid,
      nombre: String(p.nombre),
      categoria: String(p.categoria),
      subcategoria: String(p.subcategoria || ''),
      precio: aNumero(p.precio),
      activo: activo,
      createdAt: p.createdAt ? String(p.createdAt) : '',
      updatedAt: p.updatedAt ? String(p.updatedAt) : '',
      colores: colores,
      stockTotal: stockTotal,
      estado: calcularEstado(stockTotal)
    });
  });

  return resultado;
}

function listarMovimientos() {
  var tabla = leerTabla(HOJA_MOVIMIENTOS);
  var movimientos = tabla.filas.map(function (m) {
    return {
      id: String(m.id),
      productoId: String(m.productoId),
      productoNombre: String(m.productoNombre || ''),
      tipo: String(m.tipo),
      color: String(m.color || ''),
      cantidad: aNumero(m.cantidad),
      fecha: m.fecha ? String(m.fecha) : '',
      nota: String(m.nota || '')
    };
  });
  // Mas recientes primero
  movimientos.sort(function (a, b) {
    return (b.fecha || '').localeCompare(a.fecha || '');
  });
  return movimientos;
}

function calcularResumen() {
  var productos = listarProductos();
  var totalProductos = productos.length;
  var totalUnidades = 0;
  var pocoStock = 0;
  var agotados = 0;
  var valorTotal = 0;

  productos.forEach(function (p) {
    totalUnidades += p.stockTotal;
    valorTotal += p.precio * p.stockTotal;
    if (p.estado === 'agotado') agotados++;
    else if (p.estado === 'pocas') pocoStock++;
  });

  return {
    totalProductos: totalProductos,
    totalUnidades: totalUnidades,
    productosPocoStock: pocoStock,
    productosAgotados: agotados,
    valorTotalInventario: valorTotal
  };
}

// ===================== ESCRITURA: PRODUCTOS =====================

function buscarFilaProducto(productoId) {
  var sh = hoja(HOJA_PRODUCTOS);
  var datos = sh.getDataRange().getValues();
  var encabezados = datos[0].map(function (h) { return String(h).trim(); });
  var colId = encabezados.indexOf('id');
  for (var i = 1; i < datos.length; i++) {
    if (String(datos[i][colId]) === String(productoId)) {
      return { fila: i + 1, encabezados: encabezados, valores: datos[i] };
    }
  }
  return null;
}

function indiceColumna(encabezados, nombre) {
  var idx = encabezados.indexOf(nombre);
  if (idx === -1) throw new Error('Falta la columna "' + nombre + '" en la hoja.');
  return idx;
}

function crearProducto(body) {
  var nombre = (body.nombre || '').trim();
  var categoria = (body.categoria || '').trim();
  if (!nombre) throw new Error('El nombre es obligatorio.');
  if (!categoria) throw new Error('La categoria es obligatoria.');

  var sh = hoja(HOJA_PRODUCTOS);
  var encabezados = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
    .map(function (h) { return String(h).trim(); });

  var id = nuevoId();
  var ahora = ahoraISO();

  var fila = encabezados.map(function (h) {
    switch (h) {
      case 'id': return id;
      case 'nombre': return nombre;
      case 'categoria': return categoria;
      case 'subcategoria': return (body.subcategoria || '').trim();
      case 'precio': return aNumero(body.precio);
      case 'activo': return true;
      case 'createdAt': return ahora;
      case 'updatedAt': return ahora;
      default: return '';
    }
  });
  sh.appendRow(fila);

  // Crear colores iniciales si vienen
  if (Array.isArray(body.colores)) {
    body.colores.forEach(function (c) {
      if (c && c.color) {
        crearColor(id, String(c.color).trim(), aNumero(c.stock));
      }
    });
  }

  return { id: id, nombre: nombre };
}

function editarProducto(body) {
  var productoId = body.id;
  if (!productoId) throw new Error('Falta el id del medallero.');

  var encontrado = buscarFilaProducto(productoId);
  if (!encontrado) throw new Error('No se encontro el medallero.');

  var sh = hoja(HOJA_PRODUCTOS);
  var enc = encontrado.encabezados;
  var fila = encontrado.fila;

  if (body.nombre !== undefined) sh.getRange(fila, indiceColumna(enc, 'nombre') + 1).setValue(String(body.nombre).trim());
  if (body.categoria !== undefined) sh.getRange(fila, indiceColumna(enc, 'categoria') + 1).setValue(String(body.categoria).trim());
  if (body.subcategoria !== undefined) sh.getRange(fila, indiceColumna(enc, 'subcategoria') + 1).setValue(String(body.subcategoria).trim());
  if (body.precio !== undefined) sh.getRange(fila, indiceColumna(enc, 'precio') + 1).setValue(aNumero(body.precio));
  sh.getRange(fila, indiceColumna(enc, 'updatedAt') + 1).setValue(ahoraISO());

  // Actualizar colores (crear nuevos o cambiar stock de existentes)
  if (Array.isArray(body.colores)) {
    body.colores.forEach(function (c) {
      if (!c || !c.color) return;
      var color = String(c.color).trim();
      var existente = buscarColor(productoId, color);
      if (existente) {
        if (c.stock !== undefined) fijarStockColor(existente.fila, aNumero(c.stock));
      } else {
        crearColor(productoId, color, aNumero(c.stock));
      }
    });
  }

  return { id: String(productoId) };
}

function desactivarProducto(body) {
  var productoId = body.id;
  if (!productoId) throw new Error('Falta el id del medallero.');

  var encontrado = buscarFilaProducto(productoId);
  if (!encontrado) throw new Error('No se encontro el medallero.');

  var sh = hoja(HOJA_PRODUCTOS);
  var enc = encontrado.encabezados;
  sh.getRange(encontrado.fila, indiceColumna(enc, 'activo') + 1).setValue(false);
  sh.getRange(encontrado.fila, indiceColumna(enc, 'updatedAt') + 1).setValue(ahoraISO());

  return { id: String(productoId), activo: false };
}

// ===================== ESCRITURA: COLORES Y STOCK =====================

function buscarColor(productoId, color) {
  var sh = hoja(HOJA_COLORES);
  var datos = sh.getDataRange().getValues();
  var enc = datos[0].map(function (h) { return String(h).trim(); });
  var colPid = enc.indexOf('productoId');
  var colColor = enc.indexOf('color');
  var colStock = enc.indexOf('stock');
  for (var i = 1; i < datos.length; i++) {
    if (String(datos[i][colPid]) === String(productoId) &&
        String(datos[i][colColor]).trim().toLowerCase() === String(color).trim().toLowerCase()) {
      return {
        fila: i + 1,
        id: String(datos[i][enc.indexOf('id')]),
        stock: aNumero(datos[i][colStock]),
        encabezados: enc
      };
    }
  }
  return null;
}

function crearColor(productoId, color, stock) {
  var sh = hoja(HOJA_COLORES);
  var enc = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
    .map(function (h) { return String(h).trim(); });
  var fila = enc.map(function (h) {
    switch (h) {
      case 'id': return nuevoId();
      case 'productoId': return String(productoId);
      case 'color': return String(color);
      case 'stock': return aNumero(stock);
      case 'updatedAt': return ahoraISO();
      default: return '';
    }
  });
  sh.appendRow(fila);
}

function fijarStockColor(fila, nuevoStock) {
  var sh = hoja(HOJA_COLORES);
  var enc = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
    .map(function (h) { return String(h).trim(); });
  sh.getRange(fila, indiceColumna(enc, 'stock') + 1).setValue(aNumero(nuevoStock));
  sh.getRange(fila, indiceColumna(enc, 'updatedAt') + 1).setValue(ahoraISO());
}

/**
 * Maneja venta (resta), reposicion (suma) y ajuste (fija stock exacto).
 * Crea un registro en Movimientos.
 */
function registrarMovimientoStock(body, tipo) {
  var productoId = body.productoId || body.id;
  var color = (body.color || '').trim();
  var cantidad = aNumero(body.cantidad);
  var nota = (body.nota || '').trim();

  if (!productoId) throw new Error('Falta el medallero.');
  if (!color) throw new Error('Falta el color.');
  if (cantidad <= 0 && tipo !== 'ajuste') throw new Error('La cantidad debe ser mayor a 0.');

  var producto = buscarFilaProducto(productoId);
  if (!producto) throw new Error('No se encontro el medallero.');
  var nombreProducto = String(producto.valores[producto.encabezados.indexOf('nombre')]);

  var colorRow = buscarColor(productoId, color);

  var nuevoStock;
  if (tipo === 'venta') {
    if (!colorRow) throw new Error('Ese color no existe para este medallero.');
    if (cantidad > colorRow.stock) {
      throw new Error('No hay suficiente stock. Disponible: ' + colorRow.stock + ', solicitado: ' + cantidad + '.');
    }
    nuevoStock = colorRow.stock - cantidad;
    fijarStockColor(colorRow.fila, nuevoStock);
  } else if (tipo === 'reposicion') {
    if (!colorRow) {
      crearColor(productoId, color, cantidad);
      nuevoStock = cantidad;
    } else {
      nuevoStock = colorRow.stock + cantidad;
      fijarStockColor(colorRow.fila, nuevoStock);
    }
  } else { // ajuste: fija el stock exacto
    if (!colorRow) {
      crearColor(productoId, color, cantidad);
      nuevoStock = cantidad;
    } else {
      nuevoStock = cantidad;
      fijarStockColor(colorRow.fila, nuevoStock);
    }
  }

  // Marcar updatedAt del producto
  var sh = hoja(HOJA_PRODUCTOS);
  sh.getRange(producto.fila, producto.encabezados.indexOf('updatedAt') + 1).setValue(ahoraISO());

  // Registrar movimiento
  registrarMovimiento({
    productoId: productoId,
    productoNombre: nombreProducto,
    tipo: tipo,
    color: color,
    cantidad: cantidad,
    nota: nota
  });

  return {
    productoId: String(productoId),
    color: color,
    tipo: tipo,
    stock: nuevoStock
  };
}

function registrarMovimiento(datos) {
  var sh = hoja(HOJA_MOVIMIENTOS);
  var enc = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
    .map(function (h) { return String(h).trim(); });
  var fila = enc.map(function (h) {
    switch (h) {
      case 'id': return nuevoId();
      case 'productoId': return String(datos.productoId);
      case 'productoNombre': return String(datos.productoNombre || '');
      case 'tipo': return String(datos.tipo);
      case 'color': return String(datos.color || '');
      case 'cantidad': return aNumero(datos.cantidad);
      case 'fecha': return ahoraISO();
      case 'nota': return String(datos.nota || '');
      default: return '';
    }
  });
  sh.appendRow(fila);
}

// ===================== AYUDA: CREAR HOJAS AUTOMATICAMENTE =====================

/**
 * Ejecuta esta funcion UNA VEZ desde el editor de Apps Script
 * para crear las hojas con sus encabezados automaticamente.
 */
function inicializarHojas() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  crearHojaSiNoExiste(ss, HOJA_PRODUCTOS,
    ['id', 'nombre', 'categoria', 'subcategoria', 'precio', 'activo', 'createdAt', 'updatedAt']);
  crearHojaSiNoExiste(ss, HOJA_COLORES,
    ['id', 'productoId', 'color', 'stock', 'updatedAt']);
  crearHojaSiNoExiste(ss, HOJA_MOVIMIENTOS,
    ['id', 'productoId', 'productoNombre', 'tipo', 'color', 'cantidad', 'fecha', 'nota']);

  SpreadsheetApp.getUi().alert('Listo: las hojas fueron creadas o ya existian.');
}

function crearHojaSiNoExiste(ss, nombre, encabezados) {
  var sh = ss.getSheetByName(nombre);
  if (!sh) {
    sh = ss.insertSheet(nombre);
  }
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, encabezados.length).setValues([encabezados]);
    sh.setFrozenRows(1);
  }
}

# Inventario de Medalleros

Aplicación simple para llevar el inventario de medalleros (Cheerleaders, Danza y Fútbol).
Funciona desde **celular y computador**, y todo se guarda en **Google Sheets** (gratis).
Lo que registres en un dispositivo se ve en el otro.

- **Frontend:** React (mobile-first, hecho con Vite).
- **Base de datos:** Google Sheets.
- **Backend / API:** Google Apps Script publicado como aplicación web.
- Sin Firebase, sin Supabase, sin servidores pagados.

---

## Parte 1 · Crear la base de datos en Google Sheets

### Paso 1: Crear la planilla
1. Entra a [Google Sheets](https://sheets.google.com) con la cuenta de Google de la emprendedora.
2. Crea una **planilla nueva** y ponle un nombre, por ejemplo: `Inventario Medalleros`.

### Paso 2: Crear las hojas (pestañas)
Necesitas **3 hojas** con estos nombres exactos y estos encabezados en la **fila 1**.

> 💡 Más fácil: puedes saltarte la creación manual y usar la función automática
> `inicializarHojas` que viene en el código (ver Parte 2, Paso 4). Ella crea las 3 hojas por ti.

Si prefieres hacerlo a mano:

**Hoja `Productos`**

| id | nombre | categoria | subcategoria | precio | activo | createdAt | updatedAt |
|----|--------|-----------|--------------|--------|--------|-----------|-----------|

**Hoja `ColoresStock`**

| id | productoId | color | stock | updatedAt |
|----|------------|-------|-------|-----------|

**Hoja `Movimientos`**

| id | productoId | productoNombre | tipo | color | cantidad | fecha | nota |
|----|------------|----------------|------|-------|----------|-------|------|

> Los nombres de las hojas y de las columnas deben escribirse **igual** (respetando mayúsculas).

---

## Parte 2 · Crear y pegar el código de Apps Script

### Paso 3: Abrir el editor de Apps Script
1. En la planilla, ve al menú **Extensiones → Apps Script**.
2. Se abrirá el editor de código en una pestaña nueva.

### Paso 4: Pegar el código
1. Borra todo lo que aparezca en el archivo `Código.gs`.
2. Abre el archivo [`apps-script/Codigo.gs`](apps-script/Codigo.gs) de este proyecto, copia **todo** su contenido y pégalo.
3. Guarda con el ícono de disquete (o `Ctrl/Cmd + S`).
4. (Opcional pero recomendado) En la lista de funciones de arriba, elige `inicializarHojas` y presiona **Ejecutar**.
   - La primera vez Google pedirá **autorizar permisos**: acepta con la cuenta de la emprendedora.
   - Esto crea automáticamente las 3 hojas con sus encabezados.

### Paso 5: Configurar el token secreto
1. En el editor de Apps Script, ve a **⚙ Configuración del proyecto** (ícono de engranaje a la izquierda).
2. Baja hasta **Propiedades del script** → **Agregar propiedad del script**.
3. Agrega:
   - **Propiedad:** `TOKEN`
   - **Valor:** un texto secreto inventado por ti, por ejemplo `marlin-2026-medalleros-9x7`
4. Guarda. **Anota ese token**, lo necesitarás en el frontend.

### Paso 6: Publicar como aplicación web
1. Arriba a la derecha, presiona **Implementar → Nueva implementación**.
2. En "Tipo", elige **Aplicación web** (ícono de engranaje → Aplicación web).
3. Configura:
   - **Descripción:** `API Inventario`
   - **Ejecutar como:** **Yo** (tu cuenta).
   - **Quién tiene acceso:** **Cualquier persona**.
     > Esto es necesario para que la app funcione desde el celular. La seguridad la da el **token**, no quien accede.
4. Presiona **Implementar** y autoriza si lo pide.
5. Copia la **URL de la aplicación web** (termina en `/exec`). La necesitas en el siguiente paso.

> 🔁 **Importante:** cada vez que cambies el código de Apps Script, debes ir a
> **Implementar → Administrar implementaciones → ✏ editar → Versión: Nueva versión → Implementar**
> para que los cambios queden publicados.

---

## Parte 3 · Conectar y usar el frontend (React)

### Paso 7: Configurar la URL y el token
1. En la carpeta del proyecto, copia el archivo `.env.example` y renómbralo como `.env`.
2. Complétalo con tus datos:

```
VITE_API_URL=https://script.google.com/macros/s/AKfy.../exec
VITE_API_TOKEN=marlin-2026-medalleros-9x7
```

- `VITE_API_URL` = la URL que copiaste en el Paso 6.
- `VITE_API_TOKEN` = el mismo token del Paso 5 (deben ser **idénticos**).

### Paso 8: Instalar y ejecutar
Necesitas [Node.js](https://nodejs.org) instalado. Luego, en una terminal dentro de la carpeta del proyecto:

```bash
npm install
npm run dev
```

Se abrirá en `http://localhost:5173`. Verás en la terminal también una dirección de red
(algo como `http://192.168.x.x:5173`) para abrirla **desde el celular** estando en la misma red Wi-Fi.

### Paso 9: Publicar la app para usarla siempre (opcional)
Para tener un enlace fijo y usarla desde cualquier lugar, puedes subirla gratis a
[Netlify](https://www.netlify.com), [Vercel](https://vercel.com) o GitHub Pages:

```bash
npm run build
```

Esto genera la carpeta `dist/`. Súbela al servicio que prefieras y configura ahí las mismas
variables `VITE_API_URL` y `VITE_API_TOKEN`.

---

## Parte 4 · Probar desde celular y computador

1. Abre la app en el **computador** y agrega un medallero (botón **+ Agregar medallero**).
2. Abre la app en el **celular** y presiona el botón de actualizar (⟳) arriba a la derecha:
   debería aparecer el medallero que creaste en el computador.
3. Registra una **venta** desde el celular y actualiza en el computador para verla reflejada.
4. Todo queda guardado en la planilla de Google Sheets, que es tu respaldo.

---

## ¿Qué puede hacer la app?

- **Inicio:** resumen del negocio (total de medalleros, unidades, pocos, agotados y valor del inventario).
- **Medalleros:** ver todo en tarjetas, filtrar por categoría y, si es Fútbol, por tipo (Niño, Niña, Arquero, etc.).
- **Acciones por medallero:**
  - Registrar **venta** (descuenta del color elegido; no deja vender más de lo que hay).
  - **Agregar stock** (suma unidades a un color, o crea un color nuevo).
  - **Editar** nombre, categoría, precio y colores.
  - **Quitar** del listado (no se borra de verdad: queda guardado como inactivo).
- **Movimientos:** historial de ventas, reposiciones y ajustes.
- **Exportar CSV:** descarga una planilla con el inventario actual (se abre en Excel).

### Estados de stock
- **Agotado:** 0 unidades.
- **Pocas unidades:** 3 o menos.
- **Disponible:** más de 3.

---

## Notas técnicas

- Apps Script solo permite `GET` y `POST`. Por eso "editar" y "desactivar" se hacen vía `POST`
  con un campo `action` (`editarProducto`, `desactivarProducto`), cumpliendo la misma lógica que
  un `PUT`/`DELETE` lógico. Nunca se borra físicamente un producto: se marca `activo = false`.
- Las peticiones `POST` se envían con `Content-Type: text/plain` para evitar el bloqueo CORS
  típico de Apps Script en el navegador (el cuerpo igual es JSON).
- El token nunca expone credenciales privadas de Google: solo es una clave compartida que vive
  en las variables del frontend y en las Propiedades del script.

## Estructura del proyecto

```
.
├── apps-script/
│   └── Codigo.gs            # Backend / API (pegar en Apps Script)
├── src/
│   ├── api.js               # Comunicación con la API
│   ├── constantes.js        # Categorías, formatos
│   ├── App.jsx              # Pantalla principal
│   ├── styles.css           # Estilos mobile-first
│   ├── components/          # Tarjetas, formularios, modal, etc.
│   └── utils/csv.js         # Exportar a CSV
├── .env.example             # Plantilla de configuración
└── README.md
```

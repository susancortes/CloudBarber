# CloudBarber

CloudBarber es una aplicación web de administración para una barbería. Permite consultar el panel, gestionar barberos y su portafolio, y administrar servicios y paquetes con sus precios y ofertas.

## Módulos

- **Panel:** resumen de la administración.
- **Citas:** consulta las citas guardadas en MySQL, registra citas presenciales y consulta horarios disponibles por barbero.
- **Barberos:** administración de barberos y publicaciones de cortes.
- **Servicios:** creación, edición, activación/desactivación y ofertas de servicios.
- **Paquetes:** creación, edición, activación/desactivación y ofertas de paquetes.

Los servicios, paquetes y barberos se comunican con la API de Express y MySQL. Para que el panel web y la app móvil compartan la información, ambas deben consumir la misma instancia del backend, configurada para conectarse a la misma base MySQL. La base de datos de cada integrante puede ser local; clonar el repositorio no copia los registros existentes.

## Requisitos

- Git.
- Node.js 22 LTS (versión 22.12 o posterior) y npm.
- MySQL 8 o posterior. MySQL Workbench es opcional, pero facilita ejecutar el esquema.

## Instalación

Abre una terminal en la carpeta raíz del proyecto y ejecuta:

```bash
npm ci
cd backend
npm ci
cd ..
```

Hay dos archivos `package-lock.json`: uno para el frontend y otro para el backend. Por eso se instalan las dependencias en ambas carpetas.

## Configuración de la base de datos

1. Inicia el servidor de MySQL.
2. Crea tu archivo local `backend/.env` copiando la plantilla:

   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```

   En macOS o Linux, puedes usar `cp backend/.env.example backend/.env`.
3. Edita `backend/.env` y cambia `DB_USER`, `DB_PASSWORD` y `DB_PORT` según tu instalación. MySQL suele usar el puerto `3306`; el proyecto propone `3307`. Mantén `PORT=4000`, ya que el frontend se conecta a la API en ese puerto.

4. En MySQL Workbench, abre `backend/database/schema.sql` y ejecuta el script completo para preparar una base nueva. Este crea `cloudbarber_db`, las tablas —incluida la duración de las citas— y los estados iniciales. No borra los datos existentes; ejecútalo una sola vez por base nueva, ya que repetirlo puede duplicar los estados iniciales.
5. En `backend/.env`, configura `ADMIN_EMAIL` y `ADMIN_PASSWORD` (mínimo 12 caracteres). Desde la carpeta `backend`, ejecuta `node crearAdmin.js` una vez para crear la cuenta con la que entrarás al panel.
6. El esquema no incluye servicios, paquetes ni barberos de ejemplo. Después de iniciar sesión, agrega los registros necesarios desde el panel; estarán disponibles para la app móvil a través del mismo backend y base de datos.

## Agenda y disponibilidad

Al agendar desde el panel, la API valida y guarda la cita en MySQL, calcula el precio y la duración desde el servicio o paquete, y vuelve a comprobar el horario dentro de una transacción para evitar reservas simultáneas. Si se selecciona un método de pago, la cita se registra como pagada y se refleja en los ingresos; de lo contrario queda pendiente de pago.

El horario configurado es lunes a viernes de 10:00 a 20:00 y sábados y domingos de 13:00 a 20:00, con inicios cada 30 minutos. Las citas no canceladas ocupan el tiempo completo de su duración.

La API REST es compartida con la aplicación móvil. Las rutas de catálogo sin `/admin` solo devuelven elementos visibles para clientes; las rutas `/admin` requieren el token JWT del administrador y devuelven también los elementos inactivos:

- `GET /api/servicios` devuelve solo servicios activos, con duración, precio y oferta. Para mostrar una oferta, la app debe usar `precio_ofertado` cuando `tiene_oferta` sea verdadero. Administración: `GET /api/servicios/admin`.
- `GET /api/paquetes` devuelve solo paquetes activos que incluyen servicios activos, junto con duración y precios de oferta. Para mostrar una oferta, usar `precioOfertado` cuando `tieneOferta` sea verdadero. Administración: `GET /api/paquetes/admin`.
- `GET /api/barberos` devuelve solo barberos activos y sus publicaciones de cortes (`historialCortes`). Administración: `GET /api/barberos/admin`.
- El panel permite seleccionar archivos JPG, PNG, WEBP o GIF de hasta 5 MB para fotos de servicios, perfiles de barberos y cortes. Se almacenan localmente en `backend/uploads`; conserva y respalda esa carpeta al mover o desplegar el backend. También puedes seguir usando URLs de imágenes.
- `POST /api/servicios/imagenes` y `POST /api/barberos/imagenes` requieren el token JWT del administrador y reciben `multipart/form-data` con el campo `imagen`; devuelven la ruta que se guarda en el registro correspondiente.
- `GET /api/citas/disponibilidad?fecha=AAAA-MM-DD&barberoId=ID&servicioId=ID` (o `paqueteId`) devuelve los horarios vigentes para un barbero y servicio.
- `POST /api/citas/reservar` crea una reserva de cliente con estado `Pendiente`. Recibe `cliente`, `contacto` opcional, `fecha` (`AAAA-MM-DD`), `hora` (`HH:mm`), `barberoId` y exactamente uno de `servicioId` o `paqueteId`. No acepta registrar un pago. Las citas agendadas desde el panel también quedan pendientes hasta que el administrador las confirme.
- `GET /api/citas/mis-citas/:id/estado` permite al cliente autenticado consultar el estado actualizado de una reserva propia. La app móvil consulta el estado durante un máximo de 10 minutos después de reservar y muestra la confirmación cuando el administrador la aprueba.

Los cambios del administrador que se guardan desde el panel (incluidos ofertas, estado activo/inactivo y cortes del portafolio) se escriben en MySQL; las consultas públicas anteriores leen esos mismos datos, por lo que la app móvil los verá en su siguiente consulta. Los elementos inactivos no se devuelven al cliente; los paquetes con algún servicio inactivo tampoco se ofrecen. La app móvil debe consultar disponibilidad antes de reservar y manejar una respuesta `409` si el horario se ocupa entre la consulta y el envío. El servidor vuelve a validar el horario dentro de una transacción. Desde un teléfono físico, `localhost` apunta al propio teléfono: la app debe usar la IP local del equipo donde corre el backend o la URL del servidor desplegado.

`backend/.env` contiene credenciales locales y está excluido de Git. No lo compartas ni reemplaces la plantilla `.env.example` con contraseñas reales. Si alguna contraseña ya se subió al repositorio, cámbiala: ignorar o retirar el archivo no elimina su contenido del historial anterior de Git.

## Iniciar la aplicación

Se necesitan dos terminales, ambas abiertas en la carpeta raíz del proyecto.

**Terminal 1 — API:**

```bash
cd backend
npm run dev
```

La API debe indicar que está escuchando en `http://localhost:4000`. Puedes comprobarla abriendo esa dirección en el navegador.

**Terminal 2 — frontend:**

```bash
npm run dev
```

Abre la dirección que muestre Vite, normalmente `http://localhost:5173`.

Deja ambas terminales abiertas mientras uses la aplicación. Si cambias la configuración de MySQL, reinicia la API.

## Comandos útiles

Ejecuta estos comandos desde la raíz del proyecto:

```bash
npm run build
npm run lint
```

Para iniciar solo el backend sin recarga automática, ejecuta `npm start` desde `backend`.

## Solución de problemas

- **La API no conecta con MySQL:** confirma que MySQL esté iniciado y revisa `DB_HOST`, `DB_USER`, `DB_PASSWORD` y `DB_PORT` en `backend/.env`.
- **Error `Unknown database 'cloudbarber_db'`:** ejecuta `backend/database/schema.sql` en MySQL Workbench.
- **El catálogo aparece vacío:** es normal en una base nueva; el esquema no incluye datos de ejemplo para servicios, paquetes o barberos.
- **El frontend no se conecta a la API:** confirma que el backend esté ejecutándose en el puerto `4000`.
- **El puerto ya está ocupado:** cierra el otro proceso que lo usa antes de iniciar la aplicación.

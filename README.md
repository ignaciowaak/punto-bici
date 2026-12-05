# Punto Bici

Tienda online de la bicicletería Punto Bici (Mar del Plata, Zona Centro). El sitio público lee el catálogo por REST desde Firebase Realtime Database (plan Spark). El panel de administración es otra página, con Firebase Authentication. El único medio de pago es **Mercado Pago Checkout Pro**, creado por una función de Netlify. Las fotos van a **Cloudinary** (cuando haya credenciales); la base solo guarda la URL y el `public_id`.

## Requisitos

- Node.js 22 o superior
- Un proyecto de Firebase en plan Spark, con Realtime Database y Authentication (correo y contraseña)
- Una cuenta de Mercado Pago (para cobrar)
- Una cuenta de Cloudinary del plan gratis (para las fotos; se puede dejar para después)

## Variables de entorno

Copiá `.env.example` a `.env`. No subas `.env`.

| Variable | Para qué |
|---|---|
| `MP_ACCESS_TOKEN` | Access token de Mercado Pago. En pruebas empieza con `TEST-`. |
| `MP_WEBHOOK_SECRET` | Secreto del webhook, para validar la firma `x-signature`. |
| `URL` | URL pública del sitio. En local: `http://localhost:8888`. |
| `FIREBASE_PROJECT_ID` | `the-pic-c437e` |
| `FIREBASE_CLIENT_EMAIL` | Email de la cuenta de servicio. |
| `FIREBASE_PRIVATE_KEY` | Clave privada de la cuenta de servicio. En Netlify, con `\n` escapados. |
| `FIREBASE_DATABASE_URL` | `https://the-pic-c437e-default-rtdb.firebaseio.com` |
| `FIREBASE_WEB_API_KEY` | API key pública (ya está en el ejemplo). |
| `PB_ALLOW_OPEN_DB` | Solo en tu máquina, y solo si todavía no desplegaste las reglas. Poné `1`. En Netlify dejalo vacío. |
| `CLOUDINARY_CLOUD_NAME` | Nombre de la nube. |
| `CLOUDINARY_API_KEY` | API key. |
| `CLOUDINARY_API_SECRET` | Secreto. Nunca va al navegador: la firma se arma en una función. |

La configuración pública de Firebase (apiKey, authDomain, databaseURL, etc.) está en el código del panel. No es un secreto. No se usa Firebase Storage ni Cloud Functions.

## Correr en local

```bash
npm install
cp .env.example .env
# completá MP_ACCESS_TOKEN de prueba y, para escribir pedidos sin cuenta de servicio:
# PB_ALLOW_OPEN_DB=1
npm run seed
npm start
```

`npm start` ejecuta `netlify dev` en el puerto 8888. La tienda queda en http://localhost:8888 y el panel en http://localhost:8888/admin/ (no hay enlace desde la tienda).

`npm test` corre las pruebas de precios, promociones, búsqueda, horarios y firma.

## Cargar el contenido de ejemplo

```bash
npm run seed
```

Escribe en Realtime Database la configuración, las categorías (3 niveles), los productos de ejemplo, las promociones, el índice de búsqueda y las redirecciones. **No sube fotos.** Los productos se ven con el recuadro «Foto próximamente».

Productos de ejemplo (precios de muestra):

- Cubierta R29 + Cámara — $34.000
- Palancas triples (aluminio) — $29.000
- Pastillas de freno (par) — $18.000
- Asiento TT acolchonado — $28.000
- Cambio trasero 7v — $34.000
- Disco de freno (colocado) — $39.000

Los costos de envío por zona están marcados como ejemplo en el checkout y en Envíos. El aviso de arriba también lo dice. Se editan en el panel.

## Reglas de Realtime Database

El archivo `database.rules.json` deja:

- lectura pública de `config`, `categorias`, `catalogo`, `detalle`, `promociones`, `indiceBusqueda`, `redirecciones` y `banners`;
- escritura de ese contenido solo si `admins/{uid}` es `true`;
- `admins` no se puede escribir desde el cliente (se carga en la consola o con la cuenta de servicio);
- `pedidos`, `customers`, `metrics`, `turnos`, `avisos`, `arrepentimientos` y `meta` no los escribe el navegador: los escriben las funciones con el Admin SDK.

Para publicarlas:

```bash
npx firebase-tools login
npx firebase-tools deploy --only database --project the-pic-c437e
```

Hacelo **después** de crear el usuario admin y el nodo `admins/{uid}`, y de cargar la cuenta de servicio en Netlify. Si desplegás las reglas sin cuenta de servicio, el checkout no puede guardar pedidos.

## Usuario administrador

1. En Firebase Console → Authentication → Sign-in method, activá **Correo electrónico/contraseña**.
2. En Users, creá un usuario con una contraseña larga (12 caracteres o más, con letras y números).
3. Copiá el UID.
4. En Realtime Database, creá `admins/{ese-uid}` con el valor `true` (booleano, no el texto "true").
5. Entrá a `/admin/` e iniciá sesión. Si el UID no está en `admins`, la sesión se cierra.

Desde el panel no se pueden crear cuentas. «Olvidé mi contraseña» manda el correo de Firebase.

El panel no está enlazado desde la tienda y lleva `noindex`.

## Qué se edita en el panel

- Productos: alta, precio, stock, categoría, destacado, visible, foto (cuando Cloudinary esté configurado).
- Categorías anidadas (hasta 3 niveles): crear, ordenar, ocultar, archivar. No se archiva una rama que tenga productos o hijos.
- Promociones de precio: porcentaje, precio fijo o combo, con vigencia y alcance por producto o por categoría. Si dos aplican, gana el precio más bajo.
- Publicidad: textos y enlaces para la home, una franja, el listado o un aviso.
- Contenido: nombre, dirección, WhatsApp, horarios, aviso superior, nota de envíos, logo en texto y todos los textos de interfaz (JSON).
- Pedidos, turnos, avisos de stock y botón de arrepentimiento.
- Métricas: visitas por día, cantidad de pedidos, clientes e ingresos. Hay un botón para bajar un backup JSON.

Al guardar productos, categorías o promociones se regenera `/indiceBusqueda` y sube `config/version`. La tienda usa esa versión para no volver a bajar el catálogo si no cambió.

## Fotos (Cloudinary)

Las tres variables se leen solo del entorno. No van en el código ni en el repositorio.

| Variable | Uso |
|---|---|
| `CLOUDINARY_CLOUD_NAME` | Nombre de la nube. |
| `CLOUDINARY_API_KEY` | API key. La función de firma se la pasa al panel para armar el POST de subida. |
| `CLOUDINARY_API_SECRET` | Solo en el servidor. Firma la subida y el borrado. |

Con esas variables cargadas (en `.env` local o en Netlify):

1. En el panel, en un producto, elegís una foto. El navegador la recorta a un máximo de 1600 px y la pasa a WebP.
2. `POST /api/cloudinary-sign` (con la sesión de admin) devuelve la firma. El panel sube el archivo directo a Cloudinary.
3. En Realtime Database se guarda `{ publicId, url, alt, orden }`. `url` es el `secure_url`. No se guarda el archivo ni base64.
4. La tienda muestra la foto con `f_auto,q_auto,c_limit,w_…`. El ancho pedido no pasa de 1600 px (tarjetas 400, ficha 900, hero 1280).
5. **Reemplazar** sube la foto nueva y borra la anterior. **Quitar** llama a `POST /api/cloudinary-borrar`, que destruye el `public_id` en Cloudinary y saca el enlace de la base.
6. Si Cloudinary no está configurado, la tienda sigue mostrando «Foto próximamente» y el panel avisa que no subió nada.

El nombre de la nube se copia a `config/cloudinary/cloudName` en la primera subida, porque hace falta para armar la URL si todavía no hay `secure_url`. No es el secreto.

### Migración

`scripts/migrate-images-to-cloudinary.ts` hace dos cosas, y se puede correr más de una vez:

- Si en la base hay una imagen embebida (`data:image…`), la sube a `punto-bici/migracion/…` y deja solo `publicId` y `url`.
- Si un producto no tiene foto de Cloudinary, genera una imagen de ejemplo con su nombre, la sube a `punto-bici/productos/{id}` (con `overwrite`) y escribe el enlace.

Lo que ya apunta a `res.cloudinary.com` no se vuelve a subir.

Hace falta poder leer y escribir la base: cuenta de servicio (`FIREBASE_CLIENT_EMAIL` y `FIREBASE_PRIVATE_KEY`) o, si las reglas todavía están abiertas, `PB_ALLOW_OPEN_DB=1`.

```bash
# Ver el plan, sin subir ni escribir
npm run migrate:images -- --dry-run

# Subir y reescribir la base
npm run migrate:images
```

Sin las tres variables de Cloudinary, `--dry-run` igual lista el plan. La corrida real termina con error y no escribe.

## Probar Mercado Pago

1. En [Mercado Pago Developers](https://www.mercadopago.com.ar/developers/panel/app) creá una aplicación y copiá el **access token de prueba** (`TEST-…`) a `MP_ACCESS_TOKEN`.
2. Creá un usuario de prueba comprador y uno vendedor en el panel de developers.
3. Entrá a la tienda con `npm start`, armá un carrito y tocá **Pagar con Mercado Pago**.
4. Te lleva a Checkout Pro (sandbox). Si el celular tiene la app de Mercado Pago, el link puede abrirla; si no, se paga en la web con la tarjeta de prueba.
5. Tarjetas de prueba (titular APRO, DNI 12345678):
   - Mastercard `5031 7557 3453 0604`, vencimiento `11/30`, CVV `123` → pago aprobado
   - Para rechazado, usá el titular `OTHE`
   - Para pendiente, el titular `CONT`
6. La vuelta es `/pago/exito`, `/pago/pendiente` o `/pago/error`. Esas pantallas no confían en el texto de la URL: consultan el pedido en el servidor. Si Mercado Pago manda `payment_id`, la función vuelve a leer el pago en la API.
7. El webhook es `POST /api/mp-webhook`. Validá la firma con `MP_WEBHOOK_SECRET`. El aviso es idempotente: el mismo `payment_id` no descuenta el stock dos veces. En local Mercado Pago no llega al webhook; la pantalla de retorno igual consulta el pago si viene `payment_id`.

El stock baja recién cuando el pago está aprobado. Si no alcanza, el pedido queda `pagado_revisar_stock`.

## Publicar en Netlify

No está publicado todavía. Cuando quieras:

1. Subí este repositorio a Netlify (build `npm run build`, publish `dist`, functions `netlify/functions`). `netlify.toml` ya lo declara.
2. Cargá las variables de entorno en el sitio. `PB_ALLOW_OPEN_DB` tiene que quedar vacío.
3. Cargá la cuenta de servicio y el token de Mercado Pago de **producción** solo ahí.
4. En Mercado Pago, la URL de notificación puede ser `https://tu-dominio/api/mp-webhook`.
5. Desplegá las reglas de Realtime Database.
6. En el panel, reemplazá los textos de ejemplo (envíos, aviso, datos del local, CUIT) y subí las fotos reales.

## Límites del plan gratis

La tienda no abre el SDK de Firebase: lee por REST y guarda el catálogo en el navegador hasta que cambie `config/version`. Las fotos no viven en la base. Las visitas se anotan una vez por sesión, en `metrics/visitas/AAAA-MM-DD`, desde una función. Conviene mirar la pestaña Usage de Firebase una vez por semana: en Spark, si se pasa el cupo, ese servicio se apaga hasta el mes siguiente.

## Legales

Los textos de términos, privacidad, cambios, envíos y medios de pago son un modelo para que los revise el contador o el abogado del local. El botón de arrepentimiento (Resolución 424/2020) está en el pie y en `/arrepentimiento`, sin registro, y devuelve un código `ARR-…`.

# Punto Bici

Tienda online de la bicicletería Punto Bici (Mar del Plata, Zona Centro). El sitio público lee el catálogo por REST desde Firebase Realtime Database (plan Spark). El panel de administración es otra página, con Firebase Authentication. El único medio de pago es **Mercado Pago Checkout Pro**, creado por una función de Netlify. El retiro en el local también se paga online: no hay transferencia, descuento de contado ni pedido «reservado». La línea de cuotas («Hasta N cuotas sin interés con Mercado Pago») solo se muestra si el panel la activa, con la cantidad y la marca de sin interés; no se calcula el monto de cada cuota. Las fotos se piden a Cloudinary con `f_auto,q_auto`: miniatura `w_400`, ficha `w_900`, zoom `w_1200` y un fondo `w_32,e_blur:1000`. Firmar y borrar siguen en funciones de Netlify. Las fotos van a **Cloudinary** (cuando haya credenciales); la base solo guarda la URL y el `public_id`.

## Requisitos

- Node.js 22 o superior
- Un proyecto de Firebase en plan Spark, con Realtime Database y Authentication (correo y contraseña)
- Una cuenta de Mercado Pago (para cobrar)
- Una cuenta de Cloudinary del plan gratis (para las fotos; se puede dejar para después)

## Reglas de la base

Las reglas de Realtime Database **ya están publicadas** en la raíz de `the-pic-c437e`. Una escritura anónima responde 401. No está en modo prueba.

`database.rules.json` de este PR suma, sin sacar nada de lo publicado: `$other` explícito, `mpConexion`, `oauthMp`, `stockMov` y el índice `pedidos/creado`. Publicarlo es opcional y lo hace Ignacio a mano desde la consola, con un respaldo previo, porque publicar **reemplaza el archivo entero**. Este repositorio no corre `firebase deploy` ni siembra la base.

## Variables de entorno

Copiá `.env.example` a `.env` en la tienda. No subas `.env`. Los secretos de Mercado Pago van **solo** al sitio Netlify de la tienda, nunca al panel y nunca con prefijo `VITE_`.

| Variable | Dónde | Para qué |
|---|---|---|
| `MP_CLIENT_ID` | Tienda | App de Mercado Pago. |
| `MP_CLIENT_SECRET` | Tienda | Secreto de esa app. |
| `MP_REDIRECT_URI` | Tienda | URL exacta del callback, por ejemplo `https://punto-bici.netlify.app/api/mp-oauth-callback`. |
| `MP_TOKEN_ENC_KEY` | Tienda | Clave para cifrar los tokens en la base. `openssl rand -base64 32`. |
| `MP_WEBHOOK_SECRET` | Tienda | Firma del webhook. Sigue en el entorno, no en la base. |
| `MP_ACCESS_TOKEN` | Tienda | Respaldo opcional si todavía no conectaste la cuenta. |
| `ADMIN_ORIGIN` | Tienda | Origen del panel, sin barra final. |
| `URL` | Tienda | Origen de la tienda. En local: `http://localhost:8888`. |
| `VITE_API_ORIGIN` | Solo el panel | URL de la tienda, por ejemplo `https://punto-bici.netlify.app`. |
| `FIREBASE_PROJECT_ID` | Tienda | `the-pic-c437e` |
| `FIREBASE_CLIENT_EMAIL` | Tienda | Email de la cuenta de servicio. |
| `FIREBASE_PRIVATE_KEY` | Tienda | Clave privada. En Netlify, con `\n` escapados. |
| `FIREBASE_DATABASE_URL` | Tienda | `https://the-pic-c437e-default-rtdb.firebaseio.com` |
| `FIREBASE_WEB_API_KEY` | Tienda | API key pública. |
| `VITE_FIREBASE_*` | Tienda y panel | La misma config pública. |
| `TURNSTILE_SECRET` | Tienda | Opcional. |
| `VITE_TURNSTILE_SITE_KEY` | Tienda | Opcional. |
| `CLOUDINARY_CLOUD_NAME` | Tienda | Nombre de la nube. |
| `CLOUDINARY_API_KEY` | Tienda | API key. |
| `CLOUDINARY_API_SECRET` | Tienda | Secreto. La firma se arma en una función. |

No se usa Firebase Storage ni Cloud Functions.

## Correr en local

```bash
npm install
cp .env.example .env
# completá MP_ACCESS_TOKEN de prueba y, para escribir pedidos sin cuenta de servicio:
npm run seed
npm start
```

`npm start` ejecuta `netlify dev` en el puerto 8888. La tienda queda en http://localhost:8888. `/admin` responde 404: el panel es otro sitio.

```bash
npm run dev:admin
```

El panel local queda en http://localhost:5174. En `.env` del panel hacen falta `VITE_API_ORIGIN=http://localhost:8888` y `ADMIN_ORIGIN=http://localhost:5174` en la tienda, para que el navegador pueda llamar a las funciones.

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

## Dónde viven los datos

El proyecto es `the-pic-c437e` y los datos de la tienda están en la raíz: catálogo, pedidos, `admins/{uid}` y el resto. `nodo()` solo normaliza la ruta; no agrega otro prefijo.

El cupo de Spark es el de ese proyecto. Authentication es la misma consola: el panel no ofrece alta de usuarios y solo entra quien tenga `admins/{uid}` en `true`.

## Reglas

Las reglas que están en vivo alcanzan para este código. El archivo del repo es un superconjunto. Si Ignacio lo publica, que baje antes una copia desde la consola: el publish reemplaza todo el archivo. No hay script ni CI que lo haga.

Los nodos `mpConexion` y `oauthMp` quedan con lectura y escritura en falso. Solo los escribe el Admin SDK.

## Panel (otro sitio Netlify)

El panel no se construye con la tienda y la tienda no lo enlaza. `/admin` en la tienda es un 404 de verdad y `robots.txt` no lo nombra.

1. Creá un segundo sitio Netlify con este mismo repositorio.
2. En la configuración de build, el archivo es `netlify.admin.toml` (comando `npm run build:admin`, carpeta `dist-admin`).
3. Elegí un nombre de sitio que no se adivine (no uses `panel-punto-bici`). Variables de ese sitio: `VITE_FIREBASE_*` y `VITE_API_ORIGIN` (la URL de la tienda). Ningún secreto de Mercado Pago. Si la tienda no está en `*.netlify.app`, sumá ese origen a `connect-src` en `netlify.admin.toml`.
4. En la tienda, `ADMIN_ORIGIN` es la URL de ese panel. Las funciones responden CORS solo a ese origen y al de `URL`.
5. El HTML del panel lleva `noindex` y el sitio manda `X-Robots-Tag: noindex, nofollow`.

## Usuario administrador

1. En Firebase Console → Authentication → Sign-in method, activá **Correo electrónico/contraseña**. No actives el alta pública.
2. En Users, creá un usuario con una contraseña larga.
3. Copiá el UID.
4. En Realtime Database, creá `admins/{ese-uid}` con el valor `true`.
5. Entrá al sitio del panel e iniciá sesión. Si el UID no está en esa lista, la sesión se cierra.

Desde el panel no se pueden crear cuentas. «Olvidé mi contraseña» manda el correo de Firebase.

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

Hace falta la cuenta de servicio (`FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` y `FIREBASE_PROJECT_ID`) para escribir. Las tres variables de Cloudinary tienen que estar en el entorno.

```bash
# Ver el plan, sin subir ni escribir
npm run migrate:images -- --dry-run

# Subir y reescribir la base
npm run migrate:images
```

Sin las tres variables de Cloudinary, `--dry-run` igual lista el plan. La corrida real termina con error y no escribe.

## Conectar Mercado Pago

El único cobro es Checkout Pro. El dueño no copia el access token: en el panel toca **Conectar Mercado Pago**.

Documentación de Mercado Pago: [crear el token](https://www.mercadopago.com.ar/developers/es/docs/security/oauth/creation) y [renovarlo](https://www.mercadopago.com.ar/developers/es/docs/security/oauth/renewal).

1. Entrá a [Tus integraciones](https://www.mercadopago.com.ar/developers/panel/app) y creá una aplicación.
2. En los detalles, editá la app y activá el flujo de código de autorización con PKCE.
3. En Redirect URL pegá exactamente `MP_REDIRECT_URI` (por ejemplo `https://punto-bici.netlify.app/api/mp-oauth-callback`). Tiene que coincidir carácter por carácter.
4. Activá el alcance `offline_access`. Sin eso Mercado Pago no entrega refresh token y no se puede renovar.
5. Copiá Client ID y Client Secret a `MP_CLIENT_ID` y `MP_CLIENT_SECRET` en el sitio de la tienda.
6. Generá `MP_TOKEN_ENC_KEY` (`openssl rand -base64 32`) y cargá `MP_WEBHOOK_SECRET` (el de la aplicación, sigue en el entorno).
7. En el panel, **Conectar Mercado Pago** llama a `POST /api/mp-oauth-start`. La función comprueba el token de Firebase y `admins/{uid}`, guarda un `state` de un solo uso que vence a los 10 minutos y un verificador PKCE, y el navegador va a `https://auth.mercadopago.com/authorization` con `response_type=code`, `platform_id=mp`, `code_challenge_method=S256` y `scope=offline_access`.
8. Mercado Pago vuelve a `/api/mp-oauth-callback`. Ahí se consume el state, se cambia el code por tokens (`grant_type=authorization_code`, con `code_verifier`) y se guardan cifrados en `mpConexion`. Después el navegador vuelve al panel.
9. El inicio del panel muestra si está conectado, el `user_id`, el apodo o email (`GET /users/me`) y la fecha de vencimiento. **Desconectar** borra los tokens.
10. Una función programada (`mp-renovar`, todos los días a las 12:00 UTC) renueva cuando faltan menos de 30 días y siempre guarda el refresh token nuevo. `/api/mp-renovar` responde 404: solo la corre el cron. Si Mercado Pago responde 5xx o 429, el checkout sigue con el token vigente y se reintenta al día siguiente. **Reconectar** aparece si el permiso ya no sirve (`invalid_grant`).

`crear-pedido`, el webhook y el estado del pedido leen ese access token. Si no hay cuenta conectada ni `MP_ACCESS_TOKEN`, el checkout muestra «Pagos no disponibles por el momento» y no crea la preferencia.

Para una prueba con tarjetas de sandbox podés, además, cargar `MP_ACCESS_TOKEN` con el token de prueba (`TEST-…`) mientras la cuenta no esté conectada. Tarjeta de prueba: Mastercard `5031 7557 3453 0604`, vencimiento `11/30`, CVV `123`, titular `APRO`, DNI `12345678`.

La vuelta es `/pago/exito`, `/pago/pendiente` o `/pago/error`. Esas pantallas consultan el pedido en el servidor. El webhook es `POST /api/mp-webhook` y exige `MP_WEBHOOK_SECRET`. Distingue cada estado (`payment_id` y estado): un pago en proceso, uno aprobado y un reembolso posterior se procesan por separado. El stock baja recién cuando el pago está aprobado. Si no alcanza, el pedido queda `pagado_revisar_stock`.

## Publicar en Netlify

No está publicado todavía. Cuando quieras:

1. Subí este repositorio a Netlify (build `npm run build`, publish `dist`, functions `netlify/functions`). `netlify.toml` ya lo declara.
2. Cargá en ese sitio las variables de la tienda (cuenta de servicio, Mercado Pago, `ADMIN_ORIGIN`, `URL`). `MP_WEBHOOK_SECRET` es obligatorio para el webhook.
3. Creá el segundo sitio con `netlify.admin.toml` y solo las variables `VITE_*`.
4. En Mercado Pago, la URL de notificación puede ser `https://tu-dominio/api/mp-webhook`, y la Redirect URL la de `MP_REDIRECT_URI`.
5. Las reglas ya están publicadas. El `database.rules.json` de este repo es opcional: si lo publicás, hacelo a mano y con un respaldo, porque reemplaza el archivo entero.
6. En el panel, conectá Mercado Pago, reemplazá los textos de ejemplo y subí las fotos reales.

## Límites del plan gratis

La tienda no abre el SDK de Firebase: lee por REST y guarda el catálogo en el navegador hasta que cambie `config/version`. Las fotos no viven en la base. Las visitas se anotan una vez por sesión, en `metrics/visitas/AAAA-MM-DD`, desde una función. Conviene mirar la pestaña Usage de Firebase una vez por semana: en Spark, si se pasa el cupo, ese servicio se apaga hasta el mes siguiente. Ese cupo es del proyecto `the-pic-c437e` y se comparte con el resto de las apps que usen el mismo proyecto.

## Legales

Los textos de términos, privacidad, cambios, envíos y medios de pago son un modelo para que los revise el contador o el abogado del local. El botón de arrepentimiento (Resolución 424/2020) está en el pie y en `/arrepentimiento`, sin registro, y devuelve un código `ARR-…`.

## Mercado Pago por OAuth (cobros directo a tu cuenta)

El panel tiene **«Conectar con Mercado Pago»** (sección *Tienda › Mercado Pago*). El flujo es el
`authorization_code` oficial de Mercado Pago, con PKCE (S256) y `state` de un solo uso:

1. El botón llama a `POST /api/mp-oauth-start` con el Firebase ID token del admin. La función
   guarda `state` + `code_verifier` en `oauthMp/states/*` (privado) y devuelve la URL de
   `https://auth.mercadopago.com/authorization`.
2. Entrás con tu cuenta en la página oficial de Mercado Pago (DNI o email, contraseña y la
   verificación que pida) y aceptás. La tienda nunca ve la contraseña.
3. Mercado Pago vuelve a `MP_REDIRECT_URI` (`/api/mp-oauth-callback`). La función valida el
   `state`, cambia el `code` en `POST https://api.mercadopago.com/oauth/token` con `client_secret`
   y `code_verifier`, cifra los tokens (AES-256-GCM, `MP_TOKEN_ENC_KEY`) y los guarda en
   `mpConexion` (reglas: nadie lo lee ni escribe desde el navegador). En `config/mercadopago`
   queda solo el estado público: `oauthConectado`, `publicKey`, `liveMode`, `conectadoEn`.
4. Al cobrar, `crear-pedido` usa el token de la cuenta conectada para crear la preferencia de
   Checkout Pro: la plata entra directo a tu billetera, sin comisión de plataforma. Si el token
   venció o vence en menos de un día se renueva solo con el refresh token (además del cron diario
   `mp-renovar`).
5. **«Desconectar»** (`POST /api/mp-desconectar`) borra los tokens y marca
   `oauthConectado: false`. También podés quitar el permiso desde tu cuenta de Mercado Pago:
   Seguridad › Aplicaciones conectadas.

Sin cuenta conectada (o si el servidor de pagos no responde), el checkout muestra
«Pagos no disponibles por el momento» y ofrece reservar por WhatsApp.

**Por qué Netlify Functions y no Cloud Functions:** el proyecto Firebase `the-pic-c437e` está en el
plan Spark, que no permite desplegar Cloud Functions (piden plan Blaze con tarjeta). Las funciones
ya vivían en `netlify/functions/` y Netlify tiene plan gratuito sin tarjeta. La tienda y el panel en
GitHub Pages llaman a `VITE_API_ORIGIN` (`https://punto-bici.netlify.app`) con CORS limitado a
`ALLOWED_ORIGINS` / `ADMIN_ORIGIN`.

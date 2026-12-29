# Innova App Solutions

Este repositorio contiene **tres cosas separadas** que viven en el mismo dominio.
Cada carpeta es independiente: puedes tocar una sin riesgo de romper las otras.

```
Innova App Solutions/
│
├── web/            ← LA PÁGINA WEB PÚBLICA  (innovaapps.app)
│   ├── index.html          la página completa
│   ├── privacidad.html     política de privacidad (enlazada en el pie)
│   ├── en/                 la versión en inglés: página, privacidad y su manifest
│   ├── css/styles.css      todos los estilos
│   ├── js/main.js          menú móvil, galerías e instalación
│   ├── js/escenario.js     el banner 3D y "Arma la tuya"
│   ├── js/pantalla.js      lo que se ve en el teléfono de cada negocio
│   ├── js/escena3d.js      el teléfono y los objetos en 3D
│   ├── js/vendor/          Three.js r170, la librería de 3D (licencia MIT)
│   ├── js/temporada.js     viste al robot según la fecha
│   ├── img/                logo, íconos e imagen para compartir
│   │   ├── 3d/             el banner en imagen, para equipos sin 3D
│   │   ├── portada/        el sistema que se ve en la laptop
│   │   ├── proyectos/      la pantalla de cada proyecto en tres tamaños, con datos ficticios
│   │   ├── robot/          el robot con cada disfraz
│   │   └── demos/          capturas de los sistemas para clínicas
│   ├── sw.js               permite instalarla y usarla sin internet
│   ├── site.webmanifest    nombre e íconos de la aplicación instalada
│   ├── robots.txt          permiso para que Google la indexe
│   ├── sitemap.xml         mapa del sitio para Google
│   └── vercel.json         cabeceras de seguridad y caché
│
├── app/            ← EL PANEL DE FACTURACIÓN  (app.innovaapps.app)
│   ├── index.html          la aplicación
│   ├── css/styles.css
│   ├── js/                 un archivo por sección (ventas, gastos, etc.)
│   ├── img/
│   ├── manifest.json       datos para instalarla en el celular
│   └── sw.js               permite usarla sin internet
│
├── apps-script/    ← EL BACKEND del panel (Google Apps Script)
│   └── *.js                se sube con `clasp push`, NO se publica en Vercel
│
└── _capturas/      ← COPIA DEL PANEL CON DATOS FALSOS, para tomar capturas
```

**Regla simple:** todo lo de la página web está dentro de `web/`.
Todo lo del panel está dentro de `app/`. Nada del panel vive fuera de `app/`.

---

## Cómo se publica cada parte

En Vercel hay **dos proyectos que apuntan a este mismo repositorio**. Lo único que
los diferencia es el ajuste *Root Directory* (carpeta raíz) de cada uno:

| Proyecto en Vercel | Root Directory | Dominio |
|---|---|---|
| `innova-web` | `web` | `innovaapps.app` |
| `innova-app-solutions` | `app` | `app.innovaapps.app` |

Con eso, cada proyecto **publica solo el contenido de su carpeta**: aunque toques la
web, el panel sigue sirviendo exactamente los mismos archivos que antes.

Lo que sí ocurre es que un cambio en cualquier carpeta **dispara el despliegue de los
dos proyectos**, porque ambos vigilan el mismo repositorio. Es inofensivo —el que no
cambió vuelve a publicar lo mismo— pero si molesta, Vercel lo evita: Settings →
Build and Deployment → Root Directory → activar el interruptor **Skip deployment**,
que salta el despliegue cuando el commit no tocó esa carpeta.

### Si algún día hay que rehacer esta configuración

1. **En el proyecto del panel** (`innova-app-solutions`):
   Settings → **Build and Deployment** → bajar hasta **Root Directory** → escribir `app` → Save.
   *Ojo: no está en "General", aunque antes sí estaba ahí.*
   *Sin este paso el panel deja de cargar, porque sus archivos no están en la raíz.*

2. **El proyecto de la web:**
   Add New → Project → elegir el repositorio `Innova_App_Solutions` →
   Root Directory: `web` → Framework Preset: *Other* → Deploy.

   *Ojo: al importar, el Root Directory no siempre se guarda aunque lo escribas en
   esa pantalla. Hay que verificarlo después en Settings y volver a desplegar.*

3. **El dominio de Porkbun.** En cada proyecto de Vercel, pestaña **Domains** —
   está *afuera* de Settings, como pestaña propia del proyecto — botón **Add Domains**.

   En `innova-web` se agregan dos: `innovaapps.app` conectado a Production, y
   `www.innovaapps.app` como **Redirect to Another Domain** (308) hacia `innovaapps.app`,
   para que exista una sola dirección oficial. En `innova-app-solutions` se agrega
   `app.innovaapps.app` conectado a Production.

   En Porkbun quedó así:

   | Tipo | Host | Apunta a |
   |---|---|---|
   | A | (vacío / `@`) | `76.76.21.21` |
   | CNAME | `www` | `75b8096030081d41.vercel-dns-017.com` |
   | CNAME | `app` | `0d377bf77cc593f3.vercel-dns-017.com` |

   Los dos CNAME son distintos porque cada proyecto tiene el suyo. Si algún día
   se rehacen, hay que usar los valores que muestre Vercel, no estos.

   > **Sobre el `.app`:** los dominios terminados en `.app` solo funcionan con HTTPS.
   > Los navegadores se niegan a abrirlos por `http://`, sin excepción. Vercel emite
   > el certificado automáticamente al conectar el dominio, así que no hay que hacer
   > nada extra; pero si justo después de configurar el DNS ves un error de seguridad,
   > casi siempre es que el certificado todavía se está emitiendo. Espera unos minutos.

> Nota: la carpeta oculta `.vercel/` de tu computadora apunta al proyecto del panel.
> Si algún día usas el comando `vercel` desde la terminal, hazlo **entrando primero a
> la carpeta** (`cd web` o `cd app`), nunca desde la raíz.

---

## Datos de contacto de la página web

Si algún día cambian, hay que actualizarlos en estos archivos:

| Dato | Valor actual | Archivos |
|---|---|---|
| Dominio | `innovaapps.app` | `index.html`, `robots.txt`, `sitemap.xml` |
| WhatsApp | `50767604043` | `index.html` (todos los enlaces `wa.me` y datos para Google) |
| Correo | `info@innovaapps.app` | `index.html` (contacto, pie y datos para Google) |
| Horario | Lunes a sábado, 8:00 a. m. a 5:00 p. m. | `index.html` (contacto y datos para Google) |
| Instagram y Facebook | enlaces del pie | `index.html` (pie y datos para Google), `privacidad.html` |

La página legal `web/privacidad.html` también lleva el WhatsApp y el correo. Hay que
actualizarla, con su fecha, si la web empieza a usar formularios, Analytics, Pixel u
otro servicio que reciba datos de los visitantes.

La **imagen de vista previa**, la que se ve al compartir el enlace por WhatsApp o
Facebook, es `web/img/og-empresa.jpg` (1200×630 px). WhatsApp y Facebook guardan
la anterior por un tiempo: si se cambia, conviene hacerlo con otro nombre de archivo
y actualizar la etiqueta `og:image`.

---

## Orden de la página

Portada, Proyectos, Sistemas para clínicas, Servicios, banner 3D ("Míralo en tu tipo de
negocio"), Cómo trabajamos, Quiénes somos, Contacto y pie. El pie no enlaza al panel.

Las capturas de `img/proyectos/` se guardan 7 días en el navegador: al cambiarlas hay que usar
otro nombre de archivo.

---

## Español e inglés

El español está en `/` y el inglés en `/en/`, con el mismo diseño y los mismos `css` y `js`.
Todo cambio de texto va en las dos: `index.html` con `en/index.html`, y `privacidad.html` con
`en/privacy.html`. Los textos del teléfono 3D están en `js/pantalla.js` y los avisos en
`js/main.js`; ambos eligen el idioma con el `lang` de la página. Si alguien cambia de idioma, el navegador lo
recuerda y al volver se le ofrece con un enlace; nunca se redirige. Las imágenes fijas del
teléfono en inglés están en `img/3d/en/` y la de compartir es `img/og-company.jpg`.

---

## El banner 3D y "Arma la tuya"

Es un solo banner: cambia de negocio cada 6 segundos. Solo se detiene con el botón de
pausa o mientras alguien arma su app. El 3D se descarga solo
al acercarse al banner; si el equipo no lo soporta o tiene activado el ahorro de datos, quedan
las imágenes de `img/3d/`. Si se cambian los objetos o los colores, hay que rehacerlas.

"Arma la tuya" no guarda ni envía nada: solo escribe el mensaje de WhatsApp.

---

## Seguridad de la web

`web/vercel.json` lleva una lista de sitios permitidos (`Content-Security-Policy`). Si algún
día se agrega Analytics, un mapa u otro servicio externo, hay que sumarlo ahí o no cargará.

---

## El robot cambia según la temporada

`web/js/temporada.js` elige la imagen del robot con la fecha de Panamá. Viste a
todas las que tengan `data-robot`: la de la portada y la del contacto. En la esquina queda fijo un botón de
WhatsApp, con la flecha para volver al inicio:

| Temporada | Fechas | Imagen en `web/img/robot/` |
|---|---|---|
| Año Nuevo | 31 de diciembre a 6 de enero | `anio.webp` |
| San Valentín | 1 a 14 de febrero | `amor.webp` |
| Fiestas Patrias | 1 a 30 de noviembre | `patrias.webp` |
| Navidad | 1 a 30 de diciembre | `navidad.webp` |
| Resto del año | — | `base.webp` |

Para agregar una temporada: guarda la imagen ahí, de 795×840 px y con fondo
transparente, y agrega una línea a la lista al inicio del archivo.

Si cambias el css o el js, sube `VERSION` en `sw.js` y el `?v23` de los enlaces en `index.html`,
`privacidad.html` y las dos páginas de `en/`; si no, algunos navegadores seguirán con el archivo viejo.

Para ver un disfraz sin esperar la fecha: `innovaapps.app/?temporada=navidad`
(también `anio`, `amor`, `patrias` y `base`).

---

## La web es una PWA instalable

Es a propósito: la propuesta de venta es "hacemos PWAs", así que el sitio es uno.
El enlace *Instalar esta página como app*, en el pie, deja que el visitante la instale y lo compruebe.

Tres cosas que conviene no romper:

- **El service worker (`web/sw.js`) sirve páginas, CSS y JavaScript primero desde la
  red**, no desde el caché. Es deliberado: si sirviera el CSS guardado junto a un
  HTML nuevo, la página se vería descuadrada después de cada publicación. Solo las
  imágenes y las fuentes salen del caché.
- Al cambiar `index.html`, el CSS o el JS conviene **subir `VERSION` en `sw.js`**.
- **iOS ignora `site.webmanifest`** y usa la etiqueta `apple-touch-icon` del HTML.
  Si se cambia el ícono, hay que cambiarlo en los dos lugares.

Los íconos `icon-app-*.png` son solo el monograma, porque el logo completo con el
texto "INNOVA APP SOLUTIONS" es ilegible a 96px en una pantalla de inicio. El logo
completo (`icon-512.png`) se conserva como archivo de marca.

---

## Capturas del panel para la web

`_capturas/` es una copia del panel **que no se conecta a nada**: reemplaza las
llamadas al servidor por datos inventados. Sirve para tomar capturas de pantalla
sin exponer información de ningún cliente y sin tocar la hoja real.

No se publica en ningún lado: queda fuera de las carpetas que Vercel sube.

```
cd _capturas
node generar.mjs
```

Luego se abre `_capturas/index.html` con doble clic. El panel entra directo, sin
pedir cuenta de Google, con clientes, cotizaciones, ventas y gastos de mentira.
Abajo sale una franja verde que avisa que son datos inventados, con un botón para
ocultarla justo antes de capturar.

Hay que volver a ejecutar `node generar.mjs` cada vez que cambie `app/index.html`.
Los estilos y el JavaScript se leen directo de `app/`, así que esos siempre están
al día.

Si al capturar sale un error diciendo que una acción no guarda nada, es correcto:
solo están simuladas las pantallas de consulta, no las de guardar o borrar.

---

## El backend del panel

`apps-script/` es el código que corre en Google Apps Script y guarda los datos en
Google Sheets. **No se publica en Vercel.** Se sube aparte:

```
cd apps-script
clasp push
```

Recuerda que `clasp push` por sí solo no actualiza la Web App en vivo: hay que crear
una versión nueva y volver a desplegar el mismo ID de despliegue.

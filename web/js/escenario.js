/* Innova App Solutions — portada 3D y "Arma la tuya".
   Funciona sin 3D: se ve la imagen fija de cada negocio y la app armada se
   dibuja en un teléfono plano. Nada de lo que se escribe se guarda ni se envía
   hasta que la persona toca el botón de WhatsApp. */

import { NEGOCIOS, ANCHO, ALTO, dibujar } from './pantalla.js';

const escenario = document.getElementById('inicio');
const formulario = document.getElementById('arma-formulario');
const enlace = document.getElementById('arma-enlace');
const previa = document.getElementById('arma-previa');
const bloques = [...escenario.querySelectorAll('.escena')];
const pasos = bloques.map((bloque) => bloque.dataset.negocio);
const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
const MAXIMO = 4;
const ARMA = pasos.length - 1;

let escena = null;
let actual = 0;

/* ---------- La app que arma el visitante ---------- */

const leer = () => {
  const datos = new FormData(formulario);
  return {
    nombre: datos.get('nombre').trim(),
    tipo: datos.get('tipo'),
    color: datos.get('color'),
    funciones: datos.getAll('funcion'),
  };
};
const comoApp = ({ nombre, tipo, color, funciones }) => ({
  ...NEGOCIOS[tipo], nombre: nombre || NEGOCIOS[tipo].nombre, color, funciones,
});
const etiqueta = (campo) => formulario.querySelector(`[name="${campo}"]:checked`).closest('label').textContent.trim();

const limitarFunciones = () => {
  const casillas = [...formulario.querySelectorAll('[name="funcion"]')];
  const lleno = casillas.filter((c) => c.checked).length >= MAXIMO;
  casillas.forEach((c) => { c.disabled = lleno && !c.checked; });
};

const actualizarEnlace = () => {
  const { nombre, funciones } = leer();
  const mensaje = [
    'Hola, InnovaApps. Armé mi app en su página y quiero hacerla real.',
    nombre && `Negocio: ${nombre}`,
    `Tipo: ${etiqueta('tipo')}`,
    `Color: ${etiqueta('color')}`,
    funciones.length && `Con: ${funciones.join(', ')}`,
  ].filter(Boolean).join('\n');
  enlace.href = `${enlace.href.split('?')[0]}?text=${encodeURIComponent(mensaje)}`;
};

const ctxPrevia = previa.getContext('2d');
const pintarPrevia = () => dibujar(ctxPrevia, comoApp(leer()));

const colorDe = (paso) => (paso === ARMA ? leer().color : NEGOCIOS[pasos[paso]].color);
const colorear = (de, a, t) => {
  escenario.style.backgroundColor = t < 1
    ? `color-mix(in srgb, ${colorDe(a)} ${t * 100}%, ${colorDe(de)})`
    : colorDe(a);
};

formulario.addEventListener('input', (evento) => {
  if (evento.target.name === 'tipo') {
    const { funciones, color } = NEGOCIOS[evento.target.value];
    formulario.querySelectorAll('[name="funcion"]').forEach((c) => { c.checked = funciones.includes(c.value); });
    const muestra = formulario.querySelector(`[name="color"][value="${color}"]`);
    if (muestra) muestra.checked = true;
  }
  limitarFunciones();
  actualizarEnlace();
  pintarPrevia();
  if (escena) {
    if (evento.target.name === 'tipo') escena.cambiarTipo(evento.target.value);
    else escena.repintar();
  } else if (actual === ARMA) colorear(ARMA, ARMA, 1);
});
formulario.addEventListener('submit', (evento) => evento.preventDefault());

limitarFunciones();
actualizarEnlace();
document.fonts.ready.then(pintarPrevia);

/* ---------- El banner: un negocio a la vez ---------- */

const opciones = [...escenario.querySelectorAll('.opcion')];
const fila = escenario.querySelector('.opciones');
const imagen = document.getElementById('escena-imagen');
const pausa = document.getElementById('banner-pausa');

// Solo se detiene con el botón de pausa o mientras se arma una app.
let detenido = false;
const actualizarMarcha = () => {
  const si = !detenido && actual !== ARMA;
  escenario.classList.toggle('en-marcha', si);
  pausa.setAttribute('aria-label', si ? 'Pausar' : 'Reproducir');
};

const mostrar = (paso) => {
  actual = paso;
  bloques.forEach((bloque, i) => bloque.classList.toggle('esta-activa', i === paso));
  opciones.forEach((opcion, i) => opcion.setAttribute('aria-pressed', String(i === paso)));
  fila.scrollTo({ left: opciones[paso].offsetLeft - (fila.clientWidth - opciones[paso].offsetWidth) / 2 });
  escenario.classList.toggle('en-arma', paso === ARMA);
  actualizarMarcha();
  robotLibre();
  if (!escena) {
    if (paso !== ARMA) imagen.src = `img/3d/${pasos[paso]}.webp`;
    colorear(paso, paso, 1);
  }
};

// El turno lo marca la animación CSS del botón activo: al terminar, pasa al siguiente.
// Con "reducir movimiento" no hay animación y el banner no cambia solo.
fila.addEventListener('animationend', () => mostrar((actual + 1) % ARMA));
opciones.forEach((opcion, i) => opcion.addEventListener('click', () => mostrar(i)));
pausa.addEventListener('click', () => {
  detenido = escenario.classList.contains('en-marcha');
  if (actual === ARMA) mostrar(0);
  else actualizarMarcha();
});

// "Ármala aquí" abre el armador con el negocio que se estaba viendo.
document.addEventListener('click', (evento) => {
  const enlaceArma = evento.target.closest('a[href="#arma"]');
  if (!enlaceArma) return;
  const negocio = enlaceArma.closest('.escena')?.dataset.negocio;
  if (negocio) {
    const tipo = formulario.querySelector(`[name="tipo"][value="${negocio}"]`);
    tipo.checked = true;
    tipo.dispatchEvent(new Event('input', { bubbles: true }));
  }
  mostrar(ARMA);
});

// Deslizar el dedo a los lados cambia de negocio.
let inicioX = null;
escenario.addEventListener('pointerdown', (evento) => {
  const libre = evento.pointerType !== 'mouse' && !evento.target.closest('.opciones, .arma__panel');
  inicioX = libre ? evento.clientX : null;
});
escenario.addEventListener('pointerup', (evento) => {
  if (inicioX === null) return;
  const recorrido = evento.clientX - inicioX;
  inicioX = null;
  if (Math.abs(recorrido) > 60) mostrar((actual + (recorrido < 0 ? 1 : ARMA)) % pasos.length);
});

/* En celular el robot taparía el botón mientras se arma la app. */
let aLaVista = true;
function robotLibre() {
  document.body.classList.toggle('esta-armando', aLaVista && actual === ARMA);
}
new IntersectionObserver(([entrada]) => {
  aLaVista = entrada.isIntersecting;
  escenario.classList.toggle('fuera', !aLaVista);
  robotLibre();
}, { threshold: 0.4 }).observe(escenario);

// Un enlace directo a #arma abre el armador; al recargar, el banner empieza de nuevo.
const recargada = performance.getEntriesByType('navigation')[0]?.type === 'reload';
mostrar(window.location.hash === '#arma' && !recargada ? ARMA : 0);

/* ---------- 3D: después de que la página ya se ve ---------- */

async function iniciar3d() {
  const lienzoApp = document.createElement('canvas');
  lienzoApp.width = ANCHO;
  lienzoApp.height = ALTO;
  const ctx = lienzoApp.getContext('2d');

  const [{ crearEscena }] = await Promise.all([
    import('./escena3d.js'),
    ...['700 40px "Space Grotesk"', '600 30px "IBM Plex Sans"'].map((fuente) => document.fonts.load(fuente)),
  ]);

  escena = await crearEscena({
    lienzo3d: document.getElementById('lienzo-3d'),
    lienzoApp,
    contenedor: escenario,
    caja: escenario.querySelector('.escenario__marco'),
    cajaArma: escenario.querySelector('.escenario__marco--arma'),
    pasos,
    pasoActual: () => actual,
    alPintar: (paso) => dibujar(ctx, paso === ARMA ? comoApp(leer()) : NEGOCIOS[pasos[paso]]),
    alMover: colorear,
    quieto: () => sinMovimiento.matches,
  });
  escenario.classList.add('con-3d');
}

if (window.WebGL2RenderingContext && !navigator.connection?.saveData) {
  // Empieza con el primer gesto o a los 3,5 s: hasta entonces la imagen fija ocupa
  // el mismo lugar y los botones responden sin esperar al 3D.
  const gestos = ['pointermove', 'pointerdown', 'wheel', 'scroll', 'keydown'];
  let empezado = false;
  const empezar = () => {
    if (empezado) return;
    empezado = true;
    gestos.forEach((gesto) => window.removeEventListener(gesto, empezar));
    iniciar3d().catch(() => {});
  };
  gestos.forEach((gesto) => window.addEventListener(gesto, empezar, { passive: true }));
  window.addEventListener('load', () => setTimeout(empezar, 3500));
}

/* Innova App Solutions — portada 3D y "Arma la tuya".
   Funciona sin 3D: las imágenes fijas están en el HTML y la app armada se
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

let escena = null;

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

const colorear = (base, t) => {
  const colores = pasos.map((paso, i) => (i === pasos.length - 1 ? leer().color : NEGOCIOS[paso].color));
  escenario.style.backgroundColor = t > 0 && t < 1
    ? `color-mix(in srgb, ${colores[base + 1]} ${t * 100}%, ${colores[base]})`
    : colores[t === 1 ? base + 1 : base];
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
  bloques.at(-1).style.setProperty('--color', leer().color);
  pintarPrevia();
  if (escena) {
    if (evento.target.name === 'tipo') escena.cambiarTipo(evento.target.value);
    else escena.repintar();
  }
});
formulario.addEventListener('submit', (evento) => evento.preventDefault());

limitarFunciones();
actualizarEnlace();
bloques.at(-1).style.setProperty('--color', leer().color);
document.fonts.ready.then(pintarPrevia);

/* ---------- Títulos que se arman al aparecer ---------- */

if (!sinMovimiento.matches) {
  const observador = new IntersectionObserver((entradas) => entradas.forEach((entrada) => {
    entrada.target.classList.toggle('esta-oculta', !entrada.isIntersecting);
  }), { threshold: 0.3 });
  bloques.slice(1).forEach((bloque) => {
    bloque.classList.add('esta-oculta');
    observador.observe(bloque);
  });
}

/* En celular el robot taparía el botón mientras se arma la app. */
new IntersectionObserver(([entrada]) => {
  document.body.classList.toggle('esta-armando', entrada.isIntersecting);
}, { threshold: 0.5 }).observe(bloques.at(-1));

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
    fijo: escenario.querySelector('.escenario__fijo'),
    caja: escenario.querySelector('.escenario__marco'),
    cajaArma: escenario.querySelector('.escenario__marco--arma'),
    pasos,
    alPintar: (paso) => dibujar(ctx, paso === pasos.length - 1 ? comoApp(leer()) : NEGOCIOS[pasos[paso]]),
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

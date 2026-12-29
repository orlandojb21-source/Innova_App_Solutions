/* Innova App Solutions — escena 3D de la portada: el teléfono y los objetos
   de cada negocio. Se carga aparte y después de la página; si falla o el equipo
   no puede, quedan las imágenes fijas del HTML. */

import * as T from './vendor/three.module.min.js';
import { ANCHO, ALTO } from './pantalla.js';

const TAU = Math.PI * 2;
const limitar = (v) => Math.min(1, Math.max(0, v));
const suave = (v) => v * v * (3 - 2 * v);

/* ---------- Piezas ---------- */

const mat = (color, extra) => new T.MeshStandardMaterial({ color, roughness: 0.42, ...extra });
const pieza = (geometria, material, x = 0, y = 0, z = 0) => {
  const malla = new T.Mesh(geometria, material);
  malla.position.set(x, y, z);
  return malla;
};
const grupo = (...hijos) => new T.Group().add(...hijos);
const cilindro = (arriba, abajo, alto, lados = 40) => new T.CylinderGeometry(arriba, abajo, alto, lados);
const esfera = (radio) => new T.SphereGeometry(radio, 36, 24);

function rectangulo(w, h, r) {
  const f = new T.Shape();
  const x = w / 2;
  const y = h / 2;
  f.moveTo(-x + r, -y);
  f.lineTo(x - r, -y);
  f.absarc(x - r, -y + r, r, -Math.PI / 2, 0);
  f.lineTo(x, y - r);
  f.absarc(x - r, y - r, r, 0, Math.PI / 2);
  f.lineTo(-x + r, y);
  f.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
  f.lineTo(-x, -y + r);
  f.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return f;
}

/* Extruye una forma con bordes redondeados y la centra en profundidad. */
function volumen(forma, fondo, bisel = 0.06) {
  const g = new T.ExtrudeGeometry(forma, {
    depth: fondo, bevelEnabled: true, bevelSize: bisel, bevelThickness: bisel, bevelSegments: 3, curveSegments: 10,
  });
  return g.translate(0, 0, -fondo / 2);
}
const caja = (w, h, d, r = 0.06) => volumen(rectangulo(w - r * 2, h - r * 2, r), Math.max(0.01, d - r * 2), r);

function poligono(puntos) {
  const f = new T.Shape();
  puntos.forEach(([x, y], i) => (i ? f.lineTo(x, y) : f.moveTo(x, y)));
  f.closePath();
  return f;
}

/* ---------- Objetos de cada negocio ---------- */

function camiseta(color) {
  const f = new T.Shape();
  f.moveTo(-0.42, -0.62);
  f.lineTo(0.42, -0.62);
  f.lineTo(0.42, 0.12);
  f.lineTo(0.62, -0.02);
  f.lineTo(0.84, 0.28);
  f.lineTo(0.38, 0.62);
  f.lineTo(0.2, 0.62);
  f.quadraticCurveTo(0, 0.38, -0.2, 0.62);
  f.lineTo(-0.38, 0.62);
  f.lineTo(-0.84, 0.28);
  f.lineTo(-0.62, -0.02);
  f.lineTo(-0.42, 0.12);
  f.closePath();
  return grupo(pieza(volumen(f, 0.12, 0.07), mat(color, { roughness: 0.7 })));
}

function bolsa(color) {
  const asa = new T.TorusGeometry(0.2, 0.032, 12, 32, Math.PI);
  const blanco = mat('#ffffff');
  return grupo(
    pieza(caja(0.95, 1.05, 0.42), mat(color)),
    pieza(asa, blanco, 0, 0.5, 0.14),
    pieza(asa, blanco, 0, 0.5, -0.14),
    pieza(new T.CircleGeometry(0.19, 32), blanco, 0, 0, 0.215),
  );
}

function etiqueta(color) {
  const f = poligono([[-0.42, -0.24], [0.2, -0.24], [0.44, 0], [0.2, 0.24], [-0.42, 0.24]]);
  f.holes.push(new T.Path().absarc(0.2, 0, 0.07, 0, TAU, true));
  return grupo(pieza(volumen(f, 0.04, 0.03), mat(color)));
}

function hamburguesa() {
  const pan = mat('#e39a3c');
  const arriba = pieza(new T.SphereGeometry(0.72, 40, 20, 0, TAU, 0, Math.PI / 2), pan, 0, 0.2, 0);
  arriba.scale.y = 0.78;
  const lechuga = new T.TorusGeometry(0.64, 0.09, 10, 72);
  const p = lechuga.attributes.position;
  for (let i = 0; i < p.count; i += 1) {
    p.setZ(i, p.getZ(i) + Math.sin(Math.atan2(p.getY(i), p.getX(i)) * 11) * 0.06);
  }
  lechuga.computeVertexNormals();
  const hoja = pieza(lechuga, mat('#5fc433'), 0, 0.14, 0);
  hoja.rotation.x = Math.PI / 2;
  const queso = pieza(caja(1.18, 1.18, 0.06, 0.03), mat('#ffc53d'), 0, 0.05, 0);
  queso.rotation.set(Math.PI / 2, 0, 0.6);
  const g = grupo(
    arriba, hoja, queso,
    pieza(cilindro(0.7, 0.7, 0.2), mat('#6b3420', { roughness: 0.8 }), 0, -0.08, 0),
    pieza(cilindro(0.7, 0.6, 0.24), pan, 0, -0.32, 0),
  );
  const semilla = new T.SphereGeometry(0.035, 10, 8);
  const crema = mat('#fff1cf');
  for (let i = 0; i < 14; i += 1) {
    const a = i * 2.4;
    const r = 0.12 + (i / 14) * 0.42;
    g.add(pieza(semilla, crema, Math.cos(a) * r, 0.2 + 0.565 * Math.sqrt(1 - (r / 0.72) ** 2), Math.sin(a) * r));
  }
  return g;
}

function papas() {
  const g = grupo(pieza(cilindro(0.42, 0.3, 0.72, 4).rotateY(Math.PI / 4), mat('#ffffff')));
  const palo = caja(0.1, 0.8, 0.1, 0.02);
  const dorado = mat('#ffc53d');
  for (let i = 0; i < 12; i += 1) {
    const papa = pieza(palo, dorado, (i % 4) * 0.13 - 0.2, 0.42 + ((i * 7) % 5) * 0.04, Math.floor(i / 4) * 0.13 - 0.13);
    papa.rotation.z = ((i % 4) - 1.5) * -0.09;
    g.add(papa);
  }
  return g;
}

function vaso() {
  const pajilla = pieza(cilindro(0.04, 0.04, 0.9, 16), mat('#22d3ee'), 0.08, 0.75, 0);
  pajilla.rotation.z = -0.16;
  return grupo(
    pieza(cilindro(0.36, 0.27, 0.95), mat('#ffd9d2')),
    pieza(cilindro(0.4, 0.4, 0.09), mat('#ffffff'), 0, 0.5, 0),
    pajilla,
  );
}

function dona() {
  const g = grupo(
    pieza(new T.TorusGeometry(0.34, 0.17, 20, 44), mat('#e0a25f')),
    pieza(new T.TorusGeometry(0.34, 0.165, 20, 44), mat('#ff8fc0', { roughness: 0.25 }), 0, 0, 0.045),
  );
  const chispa = new T.CapsuleGeometry(0.018, 0.06, 4, 8);
  ['#ffffff', '#22d3ee', '#ffc53d'].forEach((color, c) => {
    const m = mat(color);
    for (let i = 0; i < 5; i += 1) {
      const a = (i * 3 + c) * (TAU / 15);
      const s = pieza(chispa, m, Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0.21);
      s.rotation.z = a * 5;
      g.add(s);
    }
  });
  return g;
}

function cruz() {
  const f = (b, l) => poligono([[-b, -l], [b, -l], [b, -b], [l, -b], [l, b], [b, b], [b, l], [-b, l], [-b, b], [-l, b], [-l, -b], [-b, -b]]);
  return grupo(
    pieza(volumen(f(0.25, 0.68), 0.2, 0.08), mat('#ffffff')),
    pieza(volumen(f(0.12, 0.5), 0.34, 0.03), mat('#0a6f86')),
  );
}

function pastilla(a, b) {
  const mitad = new T.CapsuleGeometry(0.2, 0.4, 12, 28);
  const m1 = mat(a, { roughness: 0.2 });
  const tapa = new T.SphereGeometry(0.202, 28, 14, 0, TAU, 0, Math.PI / 2);
  return grupo(
    pieza(mitad, m1),
    pieza(tapa, mat(b, { roughness: 0.2 }), 0, 0.2, 0),
    pieza(cilindro(0.202, 0.202, 0.2, 28), mat(b, { roughness: 0.2 }), 0, 0.1, 0),
  );
}

function corazon() {
  const f = new T.Shape();
  f.moveTo(0, -0.5);
  f.bezierCurveTo(-0.75, 0, -0.62, 0.55, -0.28, 0.55);
  f.bezierCurveTo(-0.1, 0.55, 0, 0.4, 0, 0.3);
  f.bezierCurveTo(0, 0.4, 0.1, 0.55, 0.28, 0.55);
  f.bezierCurveTo(0.62, 0.55, 0.75, 0, 0, -0.5);
  return grupo(pieza(volumen(f, 0.16, 0.12), mat('#ff5d6c', { roughness: 0.25 })));
}

function frasco() {
  return grupo(
    pieza(cilindro(0.34, 0.34, 0.8), mat('#ff9d3c', { roughness: 0.2 })),
    pieza(cilindro(0.345, 0.345, 0.42), mat('#ffffff'), 0, -0.06, 0),
    pieza(cilindro(0.37, 0.37, 0.22), mat('#ffffff'), 0, 0.5, 0),
  );
}

function dron() {
  const blanco = mat('#ffffff');
  const azul = mat('#0d2a63');
  const g = grupo(pieza(caja(0.62, 0.42, 0.26, 0.1), blanco), pieza(esfera(0.1), mat('#22d3ee', { roughness: 0.1 }), 0, 0, -0.16));
  const helices = [];
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([x, y]) => {
    const brazo = pieza(cilindro(0.045, 0.045, 0.75, 14), azul, x * 0.38, y * 0.32, 0.04);
    brazo.rotation.z = x * y * -0.87;
    const helice = grupo(pieza(caja(0.72, 0.08, 0.03, 0.014), azul));
    helice.position.set(x * 0.64, y * 0.54, 0.16);
    helices.push(helice);
    g.add(brazo, helice, pieza(new T.TorusGeometry(0.4, 0.028, 10, 44), blanco, x * 0.64, y * 0.54, 0.14));
  });
  g.rotation.x = -1.15;
  const todo = grupo(g);
  todo.userData.helices = helices;
  return todo;
}

function planta() {
  const g = grupo(
    pieza(cilindro(0.36, 0.26, 0.42), mat('#c96f3b', { roughness: 0.8 }), 0, -0.4, 0),
    pieza(cilindro(0.31, 0.31, 0.04), mat('#4a2a1a', { roughness: 1 }), 0, -0.19, 0),
  );
  const f = new T.Shape();
  f.moveTo(0, 0);
  f.quadraticCurveTo(-0.26, 0.38, 0, 0.86);
  f.quadraticCurveTo(0.26, 0.38, 0, 0);
  const hoja = volumen(f, 0.02, 0.025);
  for (let i = 0; i < 6; i += 1) {
    const h = pieza(hoja, mat(i % 2 ? '#a6e34a' : '#d3f58a'), 0, -0.2, 0);
    h.rotation.set(0.45 + (i % 2) * 0.2, (i / 6) * TAU, 0, 'YXZ');
    g.add(h);
  }
  return g;
}

function gota() {
  const perfil = [];
  for (let i = 0; i <= 20; i += 1) {
    const a = (i / 20) * Math.PI;
    perfil.push(new T.Vector2(Math.sin(a) * 0.2 * (1 - 0.35 * Math.cos(a) ** 2 * (a < Math.PI / 2 ? 0 : 1)) * (a > 2 ? Math.sin(a) ** 0.25 : 1), -Math.cos(a) * (a > Math.PI / 2 ? 0.42 : 0.2)));
  }
  return grupo(pieza(new T.LatheGeometry(perfil, 32), mat('#6fe0ff', { roughness: 0.08 })));
}

function llanta() {
  const goma = mat('#14161c', { roughness: 0.75 });
  const metal = mat('#dfe5ee', { metalness: 0.75, roughness: 0.25 });
  const g = grupo(pieza(new T.TorusGeometry(0.62, 0.25, 20, 56), goma));
  const taco = new T.InstancedMesh(caja(0.13, 0.09, 0.42, 0.025), goma, 30);
  const m = new T.Object3D();
  for (let i = 0; i < 30; i += 1) {
    const a = (i / 30) * TAU;
    m.position.set(Math.cos(a) * 0.86, Math.sin(a) * 0.86, 0);
    m.rotation.set(0, 0, a + Math.PI / 2);
    m.updateMatrix();
    taco.setMatrixAt(i, m.matrix);
  }
  g.add(taco, pieza(new T.TorusGeometry(0.43, 0.045, 14, 48), metal, 0, 0, 0.12));
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * TAU;
    const radio = pieza(caja(0.38, 0.12, 0.1, 0.03), metal, Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0.08);
    radio.rotation.z = a;
    g.add(radio);
  }
  const centro = pieza(cilindro(0.12, 0.12, 0.2, 28), mat('#ee9626'), 0, 0, 0.08);
  centro.rotation.x = Math.PI / 2;
  return g.add(centro);
}

function tuerca() {
  const f = poligono([0, 1, 2, 3, 4, 5].map((i) => [Math.cos((i / 6) * TAU) * 0.26, Math.sin((i / 6) * TAU) * 0.26]));
  f.holes.push(new T.Path().absarc(0, 0, 0.13, 0, TAU, true));
  return grupo(pieza(volumen(f, 0.12, 0.03), mat('#eef2f8', { metalness: 0.75, roughness: 0.25 })));
}

function llave() {
  const f = new T.Shape();
  f.moveTo(-0.1, -0.55);
  f.lineTo(0.1, -0.55);
  f.lineTo(0.1, 0.42);
  f.lineTo(0.3, 0.62);
  f.lineTo(0.3, 0.92);
  f.lineTo(0.12, 0.92);
  f.lineTo(0.12, 0.7);
  f.lineTo(-0.12, 0.7);
  f.lineTo(-0.12, 0.92);
  f.lineTo(-0.3, 0.92);
  f.lineTo(-0.3, 0.62);
  f.lineTo(-0.1, 0.42);
  f.closePath();
  return grupo(pieza(volumen(f, 0.06, 0.04), mat('#eef2f8', { metalness: 0.75, roughness: 0.25 })));
}

function moneda() {
  const oro = mat('#ffc53d', { metalness: 0.35, roughness: 0.3 });
  const disco = pieza(cilindro(0.42, 0.42, 0.12, 48), oro);
  disco.rotation.x = Math.PI / 2;
  return grupo(disco, pieza(new T.TorusGeometry(0.36, 0.035, 10, 48), oro, 0, 0, 0.06), pieza(caja(0.1, 0.36, 0.04, 0.018), mat('#a86a00'), 0, 0, 0.075));
}

function calendario() {
  const g = grupo(pieza(caja(1.1, 1.05, 0.2), mat('#ffffff')), pieza(caja(1.1, 0.3, 0.24), mat('#2f8fef'), 0, 0.42, 0));
  const dia = caja(0.17, 0.17, 0.05, 0.02);
  for (let i = 0; i < 9; i += 1) {
    g.add(pieza(dia, mat(i === 4 ? '#6ec96f' : '#cfdaef'), (i % 3) * 0.29 - 0.29, 0.1 - Math.floor(i / 3) * 0.24, 0.11));
  }
  return g;
}

function visto() {
  const f = poligono([[-0.42, 0.02], [-0.25, 0.19], [-0.08, 0.02], [0.3, 0.42], [0.47, 0.25], [-0.08, -0.32]]);
  return grupo(pieza(volumen(f, 0.14, 0.05), mat('#6ec96f')));
}

/* [objeto, x, y, z, escala, giro z]. El teléfono ocupa el centro: ±1 en x, ±2 en y. */
const CONJUNTOS = {
  tienda: () => [
    [camiseta('#ff5d7e'), -1.72, 0.95, 0.5, 1.02, 0.22], [camiseta('#ffb629'), 1.75, 1.35, -0.7, 0.9, -0.28],
    [bolsa('#ff5d7e'), 1.62, -1.15, 0.7, 1, -0.12], [camiseta('#22d3ee'), -1.65, -1.3, -0.6, 0.85, -0.2],
    [etiqueta('#ffffff'), -1.05, 2.2, -0.5, 0.8, 0.5], [etiqueta('#ffc53d'), 0.95, -2.3, 0.8, 0.7, 0.3],
  ],
  restaurante: () => [
    [hamburguesa(), -1.55, -0.95, 1, 1.08, 0.12], [papas(), 1.65, 0.75, 0.3, 0.98, -0.18],
    [vaso(), 1.6, -1.35, 0.5, 1, 0.12], [dona(), -1.6, 1.35, -0.4, 1.1, 0.3],
    [dona(), 1.05, 2.25, -0.8, 0.65, 0.8],
  ],
  clinica: () => [
    [cruz(), -1.7, 0.95, 0.3, 1.02, 0.15], [corazon(), 1.7, 1.15, 0.2, 1, -0.18],
    [frasco(), 1.6, -1.2, 0.6, 1.02, -0.15], [pastilla('#ffffff', '#ff5d6c'), -1.55, -1.05, 0.9, 1.15, 0.8],
    [pastilla('#ffffff', '#ffc53d'), -1.15, -2.1, 0.2, 0.85, -0.7], [pastilla('#ffffff', '#0a6f86'), 0.8, 2.3, -0.6, 0.8, 1],
  ],
  finca: () => [
    [dron(), -1.55, 1.45, 0.7, 0.98, 0.1], [planta(), 1.65, -1.05, 0.6, 1.15, -0.1],
    [planta(), -1.65, -1.35, 0, 0.95, 0.12], [gota(), -1.95, 0.25, 0.4, 0.95, 0], [gota(), -1.3, 0, 1, 0.75, 0],
    [gota(), 1.6, 0.75, 0.2, 1.1, 0], [gota(), 1.35, 1.75, -0.4, 0.8, 0],
  ],
  llantera: () => [
    [llanta(), -1.62, -0.75, 0.6, 1.08, 0], [llanta(), 1.78, 0.95, -0.5, 0.95, 0.4],
    [llave(), 1.65, -1.25, 0.7, 0.95, -0.5], [tuerca(), -1.5, 1.35, 0.4, 1.15, 0.3],
    [tuerca(), -0.95, 2.25, -0.4, 0.8, 0.7], [tuerca(), 0.95, -2.25, 0.8, 0.85, 0.1],
  ],
  otro: () => [
    [calendario(), -1.7, 0.85, 0.3, 1, 0.16], [moneda(), 1.6, 1.25, 0.3, 1.15, -0.2],
    [visto(), 1.65, -1.05, 0.7, 1.25, -0.1], [moneda(), -1.55, -1.25, 0.7, 1.3, 0.3], [visto(), -0.95, 2.2, -0.5, 0.8, 0.2],
  ],
};

/* ---------- Teléfono ---------- */

function telefono(lienzo) {
  const g = new T.Group();
  const negro = mat('#0a0f1c', { roughness: 0.18, metalness: 0.4 });
  g.add(pieza(volumen(rectangulo(1.98, 4.06, 0.3), 0.13, 0.035), negro));
  g.add(pieza(caja(0.05, 0.5, 0.07, 0.02), negro, 1.04, 0.7, 0));

  const pantalla = new T.CanvasTexture(lienzo);
  pantalla.colorSpace = T.SRGBColorSpace;
  pantalla.anisotropy = 8;
  g.add(pieza(new T.PlaneGeometry(1.92, 1.92 * (ALTO / ANCHO)), new T.MeshBasicMaterial({ map: pantalla, transparent: true }), 0, 0, 0.103));

  // Dorso: lo que se ve a mitad del giro, justo cuando cambia el negocio.
  const dorso = new T.Group();
  dorso.rotation.y = Math.PI;
  const logo = new T.TextureLoader().load('/img/icon-app-512.png');
  logo.colorSpace = T.SRGBColorSpace;
  dorso.add(pieza(new T.PlaneGeometry(0.95, 0.95), new T.MeshBasicMaterial({ map: logo, transparent: true }), 0, -0.1, 0.103));
  dorso.add(pieza(caja(0.72, 0.72, 0.1, 0.04), negro, -0.55, 1.5, 0.12));
  [[-0.7, 1.65], [-0.4, 1.35]].forEach(([x, y]) => {
    const lente = pieza(cilindro(0.13, 0.13, 0.08), mat('#1b2a4a', { roughness: 0.05, metalness: 0.6 }), x, y, 0.19);
    lente.rotation.x = Math.PI / 2;
    dorso.add(lente);
  });
  g.add(dorso);
  return { g, pantalla };
}

/* Un estudio con luces para que los objetos tengan reflejos. */
function ambiente(render) {
  const estudio = new T.Scene();
  estudio.add(new T.Mesh(new T.BoxGeometry(20, 20, 20), new T.MeshBasicMaterial({ color: '#8f97a8', side: T.BackSide })));
  [[0, 9, 0, 12, 1, 8, 5], [-9, 2, 3, 1, 9, 5, 3], [9, 3, -2, 1, 7, 7, 3.5], [0, 2, 9.5, 8, 5, 0.5, 1.6]].forEach(([x, y, z, w, h, d, luz]) => {
    const panel = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(luz, luz, luz) }));
    panel.position.set(x, y, z);
    estudio.add(panel);
  });
  const generador = new T.PMREMGenerator(render);
  const { texture } = generador.fromScene(estudio, 0.03);
  generador.dispose();
  return texture;
}

/* ---------- Escena ----------
   pasos: negocio de cada pantalla de la portada; el último es "Arma la tuya".
   caja: elemento que marca dónde va el teléfono, para que el CSS mande.
   alPintar(paso): dibuja en el lienzo la app que toca. */

// Deja respirar a la página entre tareas pesadas.
const pausa = () => new Promise((listo) => { setTimeout(listo, 30); });

export async function crearEscena({ lienzo3d, lienzoApp, contenedor, caja, cajaArma, pasos, pasoActual, alPintar, alMover, quieto }) {
  const render = new T.WebGLRenderer({ canvas: lienzo3d, alpha: true, antialias: true, powerPreference: 'high-performance' });
  render.debug.checkShaderErrors = false; // revisarlos obliga a esperar a la tarjeta gráfica
  await pausa();
  const escena = new T.Scene();
  escena.environment = ambiente(render);
  await pausa();
  escena.environmentIntensity = 0.62;
  const sol = new T.DirectionalLight('#ffffff', 1.9);
  sol.position.set(4, 7, 8);
  const relleno = new T.DirectionalLight('#ffffff', 0.5);
  relleno.position.set(-6, -2, 5);
  escena.add(sol, relleno);

  const camara = new T.PerspectiveCamera(30, 1, 0.1, 60);
  camara.position.z = 12;

  const mundo = new T.Group();
  const { g: movil, pantalla } = telefono(lienzoApp);
  mundo.add(movil);
  escena.add(mundo);

  const conjuntos = {};
  const crearConjunto = (nombre) => {
    if (conjuntos[nombre]) return;
    conjuntos[nombre] = CONJUNTOS[nombre]().map(([objeto, x, y, z, escala, giro], i) => {
      mundo.add(objeto);
      return { objeto, x, y, z, escala, giro, fase: i * 1.7 };
    });
  };

  const arma = pasos.length - 1;
  let calidad = Math.min(window.devicePixelRatio || 1, 2);
  // Giro en curso: del paso "de" al paso "a"; avance 1 = quieto.
  let de = pasoActual();
  let a = de;
  let avance = 1;
  let pasoPintado = -1;
  let ultimoTipo = pasos[arma];
  let cambio = null;
  let salto = 0;
  let ratonX = 0;
  let ratonY = 0;
  let arrastre = 0;
  let dedo = null;
  const mira = { x: 0, y: 0, arrastre: 0 };
  let activa = false;
  let cuadro = 0;
  let anterior = 0;
  let lentos = 0;
  let marcos = [];
  let tamano = [1, 1];

  // La cámara encuadra una caja cuadrada del HTML; en "Arma la tuya" pasa a la otra caja.
  const encuadrar = (k) => {
    const [lado, x, y] = marcos[0].map((v, i) => v + (marcos[1][i] - v) * k);
    camara.setViewOffset(lado, lado, -x, -y, ...tamano);
  };

  const medir = () => {
    const w = lienzo3d.clientWidth;
    const h = lienzo3d.clientHeight;
    render.setPixelRatio(calidad);
    render.setSize(w, h, false);
    marcos = [caja, cajaArma].map((m) => [m.offsetWidth, m.offsetLeft, m.offsetTop]);
    tamano = [w, h];
  };

  const pintarApp = (paso) => {
    alPintar(paso);
    pantalla.needsUpdate = true;
    pasoPintado = paso;
  };

  const dibujarCuadro = (ahora) => {
    const dt = Math.min(0.05, (ahora - anterior) / 1000 || 0.016);
    anterior = ahora;
    const tiempo = quieto() ? 0 : ahora / 1000;

    // Si eligen otro negocio a medio giro, se cambia el destino mientras aún no se ve.
    const pedido = pasoActual();
    if (pedido !== a && (avance === 1 || avance < 0.5)) {
      if (avance === 1) avance = 0;
      a = pedido;
    }
    avance = quieto() ? 1 : Math.min(1, avance + dt / 1.1);
    const t = suave(avance);

    // Cambio de tipo dentro de "Arma la tuya": mismo giro, pero por tiempo.
    let giroExtra = 0;
    let pesoArma = 1;
    if (cambio) {
      cambio.avance = quieto() ? 1 : Math.min(1, cambio.avance + dt / 0.9);
      const k = suave(cambio.avance);
      giroExtra = k * TAU;
      pesoArma = Math.abs(k * 2 - 1);
      if (cambio.avance >= 0.5 && !cambio.hecho) {
        cambio.hecho = true;
        ultimoTipo = cambio.tipo;
        pintarApp(arma);
      }
      if (cambio.avance === 1) cambio = null;
    }

    const paso = t >= 0.5 ? a : de;
    if (paso !== pasoPintado) pintarApp(paso);
    alMover(de, a, t);

    const pesos = {};
    const sumar = (i, peso) => {
      const esArma = i === arma;
      const tipo = esArma ? ultimoTipo : pasos[i];
      pesos[tipo] = Math.max(pesos[tipo] || 0, peso * (esArma ? pesoArma : 1));
    };
    sumar(de, limitar(1 - t * 2));
    sumar(a, limitar(t * 2 - 1));

    const amortiguar = 1 - Math.exp(-dt * 6);
    mira.x += (ratonX - mira.x) * amortiguar;
    mira.y += (ratonY - mira.y) * amortiguar;
    mira.arrastre += (arrastre - mira.arrastre) * amortiguar;
    salto *= Math.exp(-dt * 7);

    movil.rotation.set(0.06 + mira.y * 0.16, -0.32 + mira.x * 0.4 + mira.arrastre + t * TAU + giroExtra, 0.045);
    movil.position.y = Math.sin(tiempo * 1.1) * 0.07;
    movil.scale.setScalar(1 + salto * 0.06);

    Object.keys(pesos).forEach((nombre) => { if (pesos[nombre] > 0) crearConjunto(nombre); });
    Object.entries(conjuntos).forEach(([nombre, objetos]) => {
      const peso = pesos[nombre] || 0;
      objetos.forEach((o) => {
        o.objeto.visible = peso > 0.002;
        if (!o.objeto.visible) return;
        const lejos = (1 - suave(peso)) * 2.6;
        const largo = Math.hypot(o.x, o.y);
        o.objeto.position.set(
          o.x + (o.x / largo) * lejos + mira.x * o.z * 0.16,
          o.y + (o.y / largo) * lejos + Math.sin(tiempo * 1.2 + o.fase) * 0.1 - mira.y * o.z * 0.16,
          o.z,
        );
        o.objeto.rotation.set(
          Math.sin(tiempo * 0.7 + o.fase) * 0.14 + mira.y * 0.2,
          Math.sin(tiempo * 0.5 + o.fase) * 0.4 + mira.x * 0.5 + lejos * 1.4,
          o.giro + Math.sin(tiempo * 0.6 + o.fase) * 0.06,
        );
        o.objeto.scale.setScalar(o.escala * suave(peso));
        o.objeto.userData.helices?.forEach((h) => { h.rotation.z = tiempo * 28; });
      });
    });

    encuadrar((de === arma ? 1 - t : 0) + (a === arma ? t : 0));
    render.render(escena, camara);
    if (avance === 1) de = a;

    // Si el equipo no da abasto, baja la resolución antes que la fluidez.
    lentos = dt > 0.03 ? lentos + 1 : Math.max(0, lentos - 1);
    if (lentos > 30 && calidad > 1) {
      calidad = Math.max(1, calidad - 0.5);
      lentos = 0;
      medir();
    }
  };

  const ciclo = (ahora) => {
    dibujarCuadro(ahora);
    cuadro = activa ? requestAnimationFrame(ciclo) : 0;
  };
  const revisar = (visible) => {
    activa = visible && !document.hidden;
    if (activa && !cuadro) {
      anterior = performance.now();
      cuadro = requestAnimationFrame(ciclo);
    }
  };

  contenedor.addEventListener('pointermove', (evento) => {
    if (quieto()) return;
    if (evento.pointerType === 'mouse') {
      ratonX = (evento.clientX / window.innerWidth) * 2 - 1;
      ratonY = (evento.clientY / window.innerHeight) * 2 - 1;
    } else if (dedo !== null) {
      arrastre = (evento.clientX - dedo) * 0.012;
    }
  });
  // Con el dedo se gira en horizontal; el desplazamiento vertical sigue siendo de la página.
  contenedor.addEventListener('pointerdown', (evento) => {
    if (evento.pointerType !== 'mouse' && !evento.target.closest('.arma__panel, .opciones')) dedo = evento.clientX;
  });
  ['pointerup', 'pointercancel'].forEach((tipo) => window.addEventListener(tipo, () => { dedo = null; arrastre = 0; }));

  crearConjunto(pasos[a]);
  await pausa();
  await render.compileAsync(escena, camara);
  medir();
  dibujarCuadro(performance.now());

  let enPantalla = false;
  new IntersectionObserver(([entrada]) => {
    enPantalla = entrada.isIntersecting;
    revisar(enPantalla);
  }).observe(contenedor);
  document.addEventListener('visibilitychange', () => revisar(enPantalla));
  // Al cambiar de tamaño el lienzo se borra: se repinta en el mismo cuadro.
  new ResizeObserver(() => {
    medir();
    dibujarCuadro(performance.now());
  }).observe(lienzo3d);

  // Los demás negocios se preparan de a uno, antes de que hagan falta.
  (async () => {
    for (const nombre of Object.keys(CONJUNTOS)) {
      await pausa();
      crearConjunto(nombre);
    }
  })();

  return {
    repintar() {
      if (pasoPintado === arma) {
        pintarApp(pasoPintado);
        if (!quieto()) salto = 1;
      }
    },
    cambiarTipo(tipo) {
      if (pasoPintado !== arma) {
        ultimoTipo = tipo;
        return;
      }
      if (cambio && !cambio.hecho) cambio.tipo = tipo;
      else cambio = { tipo, avance: 0, hecho: false };
    },
  };
}

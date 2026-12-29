/* Innova App Solutions — dibuja la app que se ve en el teléfono.
   Los negocios se definen aquí: los usan la portada 3D y "Arma la tuya". */

export const en = document.documentElement.lang === 'en';

const EN = {
  'Mi tienda': 'My store', 'Vendido hoy': 'Sold today', 'Vender': 'Sell', 'Camisetas': 'T-shirts',
  'Mi restaurante': 'My restaurant', 'Mesa 4': 'Table 4', 'Enviar a cocina': 'Send to kitchen', 'Hamburguesa': 'Burger',
  'Papas': 'Fries', 'Mi clínica': 'My clinic', 'Citas de hoy': "Today's visits", 'Nueva cita': 'New booking',
  'Mi finca': 'My farm', 'Regado hoy': 'Sprayed today', 'Iniciar vuelo': 'Start flight', 'Lote Norte': 'North plot',
  'Lote Sur': 'South plot', 'Listo': 'Done', 'Mi llantera': 'My tire shop', 'En bodega': 'In stock',
  'Mi negocio': 'My business', 'Este mes': 'This month', 'Nuevo registro': 'New entry', 'Pendientes': 'Pending',
  'Listos': 'Done', 'Ventas': 'Sales', 'Inventario': 'Inventory', 'Citas': 'Bookings',
  'Pedidos': 'Orders', 'Clientes': 'Customers', 'Facturas': 'Invoices', 'Reportes': 'Reports',
  'Empleados': 'Staff',
};
export const t = (texto) => (en && EN[texto]) || texto;

export const NEGOCIOS = {
  tienda: {
    nombre: 'Mi tienda', color: '#8c5bee', dato: 'Vendido hoy', cifra: '$245', accion: 'Vender',
    filas: [['Camisetas', '36'], ['Jeans', '18']], funciones: ['Ventas', 'Inventario', 'Clientes', 'Facturas'],
  },
  restaurante: {
    nombre: 'Mi restaurante', color: '#ed4931', dato: 'Mesa 4', cifra: '$38.50', accion: 'Enviar a cocina',
    filas: [['Hamburguesa', '2'], ['Papas', '3']], funciones: ['Pedidos', 'Ventas', 'Inventario', 'Reportes'],
  },
  clinica: {
    nombre: 'Mi clínica', color: '#14a0b8', dato: 'Citas de hoy', cifra: '12', accion: 'Nueva cita',
    filas: [['Ana R.', '8:00'], ['Luis M.', '8:30']], funciones: ['Citas', 'Clientes', 'Facturas', 'Reportes'],
  },
  finca: {
    nombre: 'Mi finca', color: '#469b1f', dato: 'Regado hoy', cifra: '86%', accion: 'Iniciar vuelo',
    filas: [['Lote Norte', 'Listo'], ['Lote Sur', '70%']], funciones: ['Inventario', 'Empleados', 'Ventas', 'Reportes'],
  },
  llantera: {
    nombre: 'Mi llantera', color: '#ee9626', dato: 'En bodega', cifra: '128', accion: 'Vender',
    filas: [['195/65 R15', '24'], ['205/55 R16', '18']], funciones: ['Inventario', 'Ventas', 'Citas', 'Facturas'],
  },
  otro: {
    nombre: 'Mi negocio', color: '#e8609a', dato: 'Este mes', cifra: '$1,240', accion: 'Nuevo registro',
    filas: [['Pendientes', '4'], ['Listos', '27']], funciones: ['Clientes', 'Citas', 'Ventas', 'Reportes'],
  },
};

// Las funciones conservan su nombre en español: es la clave de los íconos y del formulario.
if (en) {
  Object.values(NEGOCIOS).forEach((n) => {
    ['nombre', 'dato', 'accion'].forEach((campo) => { n[campo] = t(n[campo]); });
    n.filas = n.filas.map((fila) => fila.map(t));
  });
}

const ICONOS = {
  Ventas: 'M4 19V5M4 19h16M8 15l4-5 3 3 5-7',
  Inventario: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',
  Citas: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  Pedidos: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  Clientes: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  Facturas: 'M6 3h9l4 4v14H6zM9 12h7M9 16h5',
  Reportes: 'M5 20v-8M12 20V4M19 20v-5',
  Empleados: 'M4 8h16v12H4zM9 8V4h6v4M4 13h16',
};

export const ANCHO = 600;
export const ALTO = 1240;

const OSCURO = '#05142e';
const TITULO = '"Space Grotesk", sans-serif';
const TEXTO = '"IBM Plex Sans", sans-serif';

/* app = { nombre, color, dato, cifra, accion, filas, funciones } */
export function dibujar(ctx, app) {
  const caja = (x, y, w, h, r, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  };
  const texto = (cadena, x, y, tamano, color, { peso = 600, fuente = TEXTO, alinear = 'left', max = 540 } = {}) => {
    ctx.font = `${peso} ${tamano}px ${fuente}`;
    const ancho = ctx.measureText(cadena).width;
    if (ancho > max) ctx.font = `${peso} ${tamano * (max / ancho)}px ${fuente}`;
    ctx.fillStyle = color;
    ctx.textAlign = alinear;
    ctx.textBaseline = 'middle';
    ctx.fillText(cadena, x, y);
  };

  ctx.clearRect(0, 0, ANCHO, ALTO);
  caja(0, 0, ANCHO, ALTO, 84, '#f3f5fa');

  texto('9:41', 62, 50, 26, OSCURO);
  caja(230, 34, 140, 34, 17, OSCURO);
  caja(492, 40, 46, 22, 7, OSCURO);

  caja(36, 104, 84, 84, 26, app.color);
  texto(app.nombre.trim().charAt(0).toUpperCase(), 78, 148, 46, OSCURO, { peso: 700, fuente: TITULO, alinear: 'center' });
  texto(app.nombre, 142, 148, 40, OSCURO, { peso: 700, fuente: TITULO, max: 420 });

  caja(36, 218, 528, 236, 40, app.color);
  texto(app.dato, 72, 270, 28, OSCURO);
  texto(app.cifra, 70, 358, 100, OSCURO, { peso: 700, fuente: TITULO, max: 270 });
  [46, 78, 60, 104, 88, 136].forEach((alto, i) => {
    caja(354 + i * 31, 418 - alto, 21, alto, 7, i === 5 ? '#ffffff' : 'rgba(5, 20, 46, 0.28)');
  });

  app.funciones.forEach((nombre, i) => {
    const x = 36 + (i % 2) * 272;
    const y = 482 + Math.floor(i / 2) * 146;
    caja(x, y, 256, 130, 32, '#ffffff');
    caja(x + 20, y + 33, 64, 64, 20, app.color);
    ctx.save();
    ctx.translate(x + 34, y + 47);
    ctx.scale(1.5, 1.5);
    ctx.strokeStyle = OSCURO;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke(new Path2D(ICONOS[nombre]));
    ctx.restore();
    texto(t(nombre), x + 98, y + 66, 27, OSCURO, { max: 144 });
  });

  app.filas.forEach(([nombre, valor], i) => {
    const y = 786 + i * 104;
    caja(36, y, 528, 90, 28, '#ffffff');
    caja(60, y + 33, 24, 24, 12, app.color);
    texto(nombre, 106, y + 46, 29, OSCURO, { max: 290 });
    texto(valor, 538, y + 46, 29, OSCURO, { peso: 600, alinear: 'right', max: 120 });
  });

  caja(36, 1010, 528, 108, 36, OSCURO);
  texto(app.accion, 300, 1065, 34, '#ffffff', { alinear: 'center', max: 470 });
  caja(210, 1184, 180, 9, 5, 'rgba(5, 20, 46, 0.35)');
}

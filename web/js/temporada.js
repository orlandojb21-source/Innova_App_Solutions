/* Innova App Solutions — viste al robot según la temporada:
   cambia todas las imágenes que tengan data-robot.
   Para agregar una, basta una línea: nombre de la imagen en img/robot/ y
   fechas "mes-día", ambas incluidas. Puede cruzar el fin de año.
   Para probar: innovaapps.app/?temporada=navidad */

(function () {
  'use strict';

  const TEMPORADAS = [
    { imagen: 'anio', desde: '12-31', hasta: '01-06' },
    { imagen: 'amor', desde: '02-01', hasta: '02-14' },
    { imagen: 'patrias', desde: '11-01', hasta: '11-30' },
    { imagen: 'navidad', desde: '12-01', hasta: '12-30' },
  ];

  // El formato sueco da "2026-12-27"; interesa la fecha de Panamá, no la del visitante.
  const hoy = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Panama' }).slice(5);

  const vigente = ({ desde, hasta }) => (desde <= hasta
    ? hoy >= desde && hoy <= hasta
    : hoy >= desde || hoy <= hasta);

  const pedida = new URLSearchParams(window.location.search).get('temporada');
  const imagen = pedida === 'base' || TEMPORADAS.some((t) => t.imagen === pedida)
    ? pedida
    : TEMPORADAS.find(vigente)?.imagen;

  if (!imagen || imagen === 'base') return;

  document.querySelectorAll('[data-robot]').forEach((robot) => {
    const original = robot.src;
    robot.addEventListener('error', () => { robot.src = original; }, { once: true });
    robot.src = `img/robot/${imagen}.webp`;
  });

  // En la oficina y en el video el robot está dentro de la imagen: solo hay gorro de Navidad.
  if (imagen === 'navidad') {
    const oficina = document.querySelector('.oficina source');
    if (oficina) oficina.srcset = 'img/oficina-ancha-navidad.webp';
    const gorro = document.getElementById('video-gorro');
    if (gorro) gorro.hidden = false;
  }
})();

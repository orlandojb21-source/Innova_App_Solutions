/* Innova App Solutions — comportamiento del sitio público.
   Sin dependencias externas: menú móvil, estado del encabezado,
   galerías, año del pie y el bloque de
   instalación, que es la demostración de qué es una PWA. */

(function () {
  'use strict';

  const en = document.documentElement.lang === 'en';

  /* ---------- Menú móvil ---------- */

  const boton = document.getElementById('menu-boton');
  const navegacion = document.getElementById('navegacion');

  if (boton && navegacion) {
    const cerrarMenu = () => {
      navegacion.classList.remove('esta-abierta');
      boton.setAttribute('aria-expanded', 'false');
      boton.setAttribute('aria-label', en ? 'Open menu' : 'Abrir menú');
    };

    boton.addEventListener('click', () => {
      const abierto = navegacion.classList.toggle('esta-abierta');
      boton.setAttribute('aria-expanded', String(abierto));
      boton.setAttribute('aria-label', abierto ? (en ? 'Close menu' : 'Cerrar menú') : (en ? 'Open menu' : 'Abrir menú'));
    });

    // Al tocar cualquier enlace el menú se cierra, si no tapa la sección destino.
    navegacion.addEventListener('click', (evento) => {
      if (evento.target.closest('a')) cerrarMenu();
    });

    document.addEventListener('keydown', (evento) => {
      if (evento.key === 'Escape' && navegacion.classList.contains('esta-abierta')) {
        cerrarMenu();
        boton.focus();
      }
    });

    // Si la pantalla vuelve a tamaño de escritorio, el estado móvil deja de aplicar.
    window.matchMedia('(min-width: 981px)').addEventListener('change', (consulta) => {
      if (consulta.matches) cerrarMenu();
    });
  }

  /* ---------- Idioma ----------
     Se recuerda el elegido y se ofrece al volver; nunca se redirige. */

  const otroIdioma = document.querySelector('.idiomas a');

  if (otroIdioma) {
    // Con el almacenamiento bloqueado, el cambio de idioma funciona igual.
    try {
      otroIdioma.addEventListener('click', () => {
        try { localStorage.setItem('idioma', otroIdioma.lang); } catch (_) { /* no se recuerda */ }
      });
      if (localStorage.getItem('idioma') === otroIdioma.lang) {
        const aviso = document.createElement('a');
        aviso.className = 'idioma-aviso';
        aviso.href = otroIdioma.href;
        aviso.lang = otroIdioma.lang;
        aviso.textContent = en ? 'Seguir en español' : 'Continue in English';
        document.getElementById('encabezado').after(aviso);
      }
    } catch (_) { /* sin aviso */ }
  }

  /* ---------- Borde del encabezado al desplazarse ---------- */

  const encabezado = document.getElementById('encabezado');

  if (encabezado) {
    const actualizarEncabezado = () => {
      encabezado.classList.toggle('esta-desplazado', window.scrollY > 12);
    };
    actualizarEncabezado();
    window.addEventListener('scroll', actualizarEncabezado, { passive: true });
  }

  /* ---------- Galerías ---------- */

  document.querySelectorAll('[data-abre]').forEach((boton) => {
    boton.addEventListener('click', () => {
      document.getElementById(boton.dataset.abre).showModal();
    });
  });

  document.querySelectorAll('.ventana').forEach((ventana) => {
    // El contenido cubre toda la ventana: un clic en ella misma es un clic fuera.
    ventana.addEventListener('click', (evento) => {
      if (evento.target === ventana) ventana.close();
    });
  });

  document.querySelectorAll('.captura button').forEach((boton) => {
    boton.addEventListener('click', () => {
      const ampliada = boton.parentElement.classList.toggle('esta-ampliada');
      boton.setAttribute('aria-pressed', String(ampliada));
      boton.scrollIntoView({ block: 'nearest', inline: 'start' });
    });
  });

  /* ---------- Año en el pie ---------- */

  const anio = document.getElementById('anio');
  if (anio) anio.textContent = String(new Date().getFullYear());

  /* ---------- Service worker ----------
     Permite que el navegador ofrezca instalar el sitio y que siga abriendo
     sin señal. La estrategia de caché está explicada en sw.js. */

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Si falla (navegador viejo, http sin cifrar), el sitio funciona igual.
      });
    });
  }

  /* ---------- Bloque de instalación ----------
     Chrome, Edge y Android avisan con 'beforeinstallprompt' y permiten abrir
     el diálogo nativo. Safari en iPhone no lo soporta: ahí solo queda explicar
     el gesto manual. Por eso el botón siempre hace algo útil. */

  const botonInstalar = document.getElementById('btn-instalar');
  const estadoInstalar = document.getElementById('estado-instalacion');

  if (botonInstalar && estadoInstalar) {
    let promptDiferido = null;

    const esIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const estaInstalada = window.matchMedia('(display-mode: standalone)').matches
      || window.navigator.standalone === true;

    const decir = (texto) => { estadoInstalar.textContent = texto; };

    if (estaInstalada) {
      botonInstalar.hidden = true;
      decir(en ? 'You already have it installed: you are viewing it as an app.' : 'Ya la tienes instalada: la estás viendo como aplicación.');
    } else if (esIOS) {
      decir(en ? 'On iPhone and iPad you install it by hand. Tap the button and I will show you how.' : 'En iPhone y iPad se instala a mano. Toca el botón y te digo cómo.');
    } else {
      decir(en ? 'It takes a few seconds and uses almost no space.' : 'Toma unos segundos y no ocupa casi espacio.');
    }

    window.addEventListener('beforeinstallprompt', (evento) => {
      evento.preventDefault();
      promptDiferido = evento;
      decir(en ? 'Your browser can install it right now.' : 'Tu navegador puede instalarla ahora mismo.');
    });

    botonInstalar.addEventListener('click', async () => {
      if (promptDiferido) {
        botonInstalar.disabled = true;
        promptDiferido.prompt();

        const { outcome } = await promptDiferido.userChoice;
        promptDiferido = null;
        botonInstalar.disabled = false;

        decir(outcome === 'accepted'
          ? (en ? 'Installing. Look for it on your home screen.' : 'Instalando. Búscala en tu pantalla de inicio.')
          : (en ? 'You canceled the installation. You can try again whenever you like.' : 'Cancelaste la instalación. Puedes volver a intentarlo cuando quieras.'));
        return;
      }

      if (esIOS) {
        decir(en ? 'On iPhone: tap Share (the square with the upward arrow), scroll down and choose "Add to Home Screen".'
          : 'En iPhone: toca Compartir (el cuadrado con la flecha hacia arriba), '
          + 'baja y elige "Añadir a pantalla de inicio".');
        return;
      }

      decir(en ? 'Your browser does not offer automatic installation. In Chrome or Edge, look for the install icon at the end of the address bar.'
        : 'Tu navegador no ofrece instalación automática. En Chrome o Edge busca '
        + 'el ícono de instalar al final de la barra de direcciones.');
    });

    window.addEventListener('appinstalled', () => {
      botonInstalar.hidden = true;
      decir(en ? 'Done. It is on your home screen, with its own icon.' : 'Lista. Ya está en tu pantalla de inicio, con su propio ícono.');
    });
  }
})();

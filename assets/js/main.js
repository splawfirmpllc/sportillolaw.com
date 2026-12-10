document.getElementById('year').textContent = new Date().getFullYear();

(function($) {

	var $window = $(window),
		$body = $('body'),
		$header = $('#header'),
		$titleBar = null,
		$nav = $('#nav'),
		$wrapper = $('#wrapper');

	// Play initial animations on page load.
	// El logo tiene su propio disparador (ver startLogoAnimation más abajo), así
	// que aquí se libera `is-preload` sin esperar al evento `load`: si un tercero
	// (GTM, Calendly, una fuente) tarda, todo se quedaba bloqueado.
		$window.on('load', function() {
			window.setTimeout(function() {
				$body.removeClass('is-preload');
			}, 100);
		});

		// Respaldo: si `load` no dispara (recursos de terceros colgados), se
		// libera de todos modos para que el logo y el carrusel arranquen.
		window.setTimeout(function() {
			$body.removeClass('is-preload');
		}, 2500);

	// Tweaks/fixes.

		// Polyfill: Object fit.
			if (!browser.canUse('object-fit')) {

				$('.image[data-position]').each(function() {

					var $this = $(this),
						$img = $this.children('img');

					// Apply img as background.
						$this
							.css('background-image', 'url("' + $img.attr('src') + '")')
							.css('background-position', $this.data('position'))
							.css('background-size', 'cover')
							.css('background-repeat', 'no-repeat');

					// Hide img.
						$img
							.css('opacity', '0');

				});

			}

	// Header Panel.

		// Nav.
			var $nav_a = $nav.find('a');

			$nav_a
				.addClass('scrolly')
				.on('click', function() {

					var $this = $(this);

					// External link? Bail.
						if ($this.attr('href').charAt(0) != '#')
							return;

					// Deactivate all links.
						$nav_a.removeClass('active');

					// Activate link *and* lock it (so Scrollex doesn't try to activate other links as we're scrolling to this one's section).
						$this
							.addClass('active')
							.addClass('active-locked');

				})
				.each(function() {

					var	$this = $(this),
						id = $this.attr('href'),
						$section = $(id);

					// No section for this link? Bail.
						if ($section.length < 1)
							return;

					// Scrollex.
						$section.scrollex({
							mode: 'middle',
							top: '5vh',
							bottom: '5vh',
							initialize: function() {

								// Deactivate section.
									$section.addClass('inactive');

							},
							enter: function() {

								// Activate section.
									$section.removeClass('inactive');

								// No locked links? Deactivate all links and activate this section's one.
									if ($nav_a.filter('.active-locked').length == 0) {

										$nav_a.removeClass('active');
										$this.addClass('active');

									}

								// Otherwise, if this section's link is the one that's locked, unlock it.
									else if ($this.hasClass('active-locked'))
										$this.removeClass('active-locked');

							}
						});

				});

		// Title Bar.
			$titleBar = $(
				'<div id="titleBar">' +
					'<a href="#header" class="toggle"></a>' +
					'<span class="title">' + $('#logo').html() + '</span>' +
				'</div>'
			)
				.appendTo($body);

		// Panel.
// Panel: forzar en todas las resoluciones
setTimeout(function() {
	$header.panel({
		delay: 500,
		hideOnClick: true,
		hideOnSwipe: true,
		resetScroll: true,
		resetForms: true,
		side: 'right',
		target: $body,
		visibleClass: 'header-visible'
	});
}, 100);

// Scrolly.
$('.scrolly').scrolly({
	speed: 1000,
	offset: $titleBar.height()
});

})(jQuery);



// === HERO: carrusel de orden fijo + ciclo del logo sincronizado con la vuelta ===
document.addEventListener('DOMContentLoaded', function() {
	const heroSection = document.getElementById('hero-section');
	let animationPhase = 1;

	// Duración de cada fotografía del hero (ms). Debe coincidir con el intervalo
	// del carrusel: el logo se sincroniza con la vuelta usando este valor.
	const SLIDE_MS = 5500;
	// Longitud de la vuelta (2 fijas + las del orden fijo). El carrusel la
	// publica al inicializarse; hasta entonces se usa el valor esperado.
	let cycleLength = window.__heroCycleLength || 12;

	// Entrada del logo: dura lo mismo que el fundido cruzado de la 1.ª imagen.
	const LOGO_IN_MS = 1200;
	// Margen de seguridad: la salida termina este tiempo ANTES de que se
	// reinicie la vuelta, para que nunca "choque" con la primera imagen nueva.
	const LOGO_OUT_MARGIN_MS = 600;
	// Fundido de salida (coincide con logoFadeOut del CSS).
	const LOGO_FADE_MS = 750;

	// Movimiento del degradado: el degradado menta de las letras se desliza
	// DENTRO del propio relleno (se mueven los `offset` de sus <stop>), sin
	// capas extra ni elementos externos. Un barrido completo dura SWEEP_MS y se
	// repite continuamente: dos barridos por vuelta del carrusel.
	const SWEEP_MS = 33000;

	// Entrada del logo: entra con la primera foto y se asienta (las letras SP
	// usan logoFadeInLeft/Right de main.css, con cascada de 60 ms).
	function replayLogoIn() {
		heroSection.classList.remove('logo-animation-active', 'logo-animation-rest', 'logo-animation-out');
		// fuerza un reflow para que el navegador reinicie las animaciones
		void heroSection.offsetWidth;
		heroSection.classList.add('logo-animation-active');
	}

	// El ciclo del logo va ATADO a la vuelta del carrusel:
	//   1) entra cuando aparece la primera imagen de la vuelta;
	//   2) se mantiene visible (con el cuadrado balanceándose);
	//   3) se desvanece antes de que termine la última fotografía;
	//   4) queda oculto hasta la siguiente vuelta, donde vuelve a entrar.
	// Los tiempos se calculan desde la duración de la vuelta, no con esperas
	// fijas, así el logo no se desfasa aunque el carrusel tarde en arrancar.
	let visibleTimer = null;
	let outTimer = null;
	let hideTimer = null;

	function clearLogoTimers() {
		window.clearTimeout(visibleTimer);
		window.clearTimeout(outTimer);
		window.clearTimeout(hideTimer);
		visibleTimer = outTimer = hideTimer = null;
	}

	// --- Barrido del degradado (efecto de movimiento) ---------------------
	// Se animan los `offset` de los <stop> de #logoMint con requestAnimationFrame
	// en lugar de CSS: los <stop> no se pueden animar de forma fiable con
	// keyframes, y así el degradado se mueve dentro de las letras sin crear
	// ninguna capa adicional ni usar blend modes.
	const mintStops = [];
	const logoGradient = document.getElementById('logoMint');
	if (logoGradient) {
		logoGradient.querySelectorAll('stop').forEach(function (stop) {
			mintStops.push(stop);
		});
	}

	// Reparto base del degradado (menta -> menta claro). Para que el barrido sea
	// CONTINUO (sin saltos al llegar a los extremos) el degradado se repite dos
	// veces: los stops viajan dentro de un tramo de 200% y la ventana visible
	// (0-100%) siempre queda cubierta por una copia del ciclo.
	const STOP_BASE = [0, 55, 100, 155, 200];
	const CYCLES = 2;
	const STOP_SPAN = 100 * CYCLES;
	let sweepRAF = null;
	let sweepStart = 0;

	function applySweep(t) {
		// t en [0,1): una vuelta completa del degradado.
		const shift = (t % 1) * STOP_SPAN;
		for (let i = 0; i < mintStops.length; i++) {
			// Se recorre el ciclo y se normaliza a [0,100): así el degradado se
			// desplaza siempre en el mismo sentido, sin retroceder de golpe.
			const pos = ((STOP_BASE[i] + shift) % STOP_SPAN) / CYCLES;
			mintStops[i].setAttribute('offset', pos.toFixed(2) + '%');
		}
		sweepRAF = window.requestAnimationFrame(function (now) {
			if (!sweepStart) sweepStart = now;
			applySweep((now - sweepStart) / SWEEP_MS);
		});
	}

	function startGradientSweep() {
		if (sweepRAF !== null || mintStops.length === 0) return;
		// Respeta la preferencia de movimiento reducido.
		if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		// Estado base: degradado en reposo antes de arrancar.
		for (let i = 0; i < mintStops.length; i++) {
			mintStops[i].setAttribute('offset', STOP_BASE[i] + '%');
		}
		sweepStart = 0;
		sweepRAF = window.requestAnimationFrame(function (now) {
			sweepStart = now;
			applySweep(0);
		});
	}

	function stopGradientSweep() {
		if (sweepRAF !== null) {
			window.cancelAnimationFrame(sweepRAF);
			sweepRAF = null;
		}
		for (let i = 0; i < mintStops.length; i++) {
			mintStops[i].setAttribute('offset', STOP_BASE[i] + '%');
		}
	}

	function cycleLogoAnimation() {
		if (animationPhase === 1) {
			// 1) ENTRADA, a la par de la primera fotografía.
			replayLogoIn();
			animationPhase = 2;

			// 2) Tras la entrada, reposo visible con balanceo hasta que falte
			//    poco para el final de la vuelta.
			visibleTimer = window.setTimeout(cycleLogoAnimation, LOGO_IN_MS);
		} else if (animationPhase === 2) {
			heroSection.classList.remove('logo-animation-active', 'logo-animation-out');
			heroSection.classList.add('logo-animation-rest');
			animationPhase = 3;

			// El fundido de salida debe TERMINAR antes de que acabe la última
			// fotografía. Se descuenta lo ya transcurrido (entrada) y el fade,
			// y se deja un margen para que no choque con el reinicio.
			const elapsed = LOGO_IN_MS;
			const restMs = cycleLength * SLIDE_MS - elapsed - LOGO_FADE_MS - LOGO_OUT_MARGIN_MS;

			// El logo ya está formado: el degradado empieza a desplazarse dentro
			// de las letras. Un barrido cada ~33 s da dos por vuelta.
			startGradientSweep();

			outTimer = window.setTimeout(cycleLogoAnimation, Math.max(1000, restMs));
		} else if (animationPhase === 3) {
			// 3) SALIDA: fundido, sin desplazamiento.
			heroSection.classList.remove('logo-animation-active', 'logo-animation-rest');
			heroSection.classList.add('logo-animation-out');
			animationPhase = 4;

			hideTimer = window.setTimeout(cycleLogoAnimation, LOGO_FADE_MS);
		} else if (animationPhase === 4) {
			// 4) OCULTO hasta que arranque la siguiente vuelta. No se programa
			//    nada: la entrada la dispara el propio reinicio del carrusel.
			//    El barrido se detiene para no gastar CPU con el logo oculto.
			stopGradientSweep();
			heroSection.classList.remove('logo-animation-active', 'logo-animation-rest', 'logo-animation-out');
			animationPhase = 1;
		}
	}

	// El logo entra SÓLO cuando el carrusel empieza una vuelta (posición 0:
	// Capitolio). Así su entrada siempre coincide con la primera imagen.
	function startLogoAnimation() {
		clearLogoTimers();
		stopGradientSweep();
		animationPhase = 1;
		cycleLogoAnimation();
	}

	// Señal del carrusel: se invoca en cada reinicio de vuelta.
	window.__heroOnCycleStart = function (register) {
		register(function () {
			cycleLength = window.__heroCycleLength || cycleLength;
			startLogoAnimation();
		});
	};

	// === CARRUSEL DEL HERO: ORDEN FIJO (Capitolio -> Ángel de la Independencia -> resto) ===
	// Ciclo completo, IDÉNTICO en cada vuelta (requerimiento de marca):
	//   1) Capitolio de EE. UU. (Washington, D.C.)      — posición fija 0
	//   2) Ángel de la Independencia (Ciudad de México) — posición fija 1
	//   3..N) Las demás imágenes en un orden fijo que se define abajo.
	// Al terminar la vuelta se VUELVE A LA POSICIÓN 0: el ciclo se reinicia como
	// si se refrescara la página, pero sin recargar el documento. No hay
	// aleatoriedad: el orden es verificable y siempre el mismo.
(function() {
    const container = document.querySelector('.hero-carousel');
    if (!container) return;

    // `let` y no `const`: en cada cruce la capa visible pasa a ser el clon nuevo.
    let slide = container.querySelector('img');
    if (!slide) return;

    // Ya no hay <picture> en el hero (ver comentario en index.html). Se dejan las
    // referencias por compatibilidad: si alguien las reintroduce, el código sigue
    // funcionando sin tocar nada más.
    const picture = slide.closest('picture');
    const source = picture ? picture.querySelector('source') : null;

    // Data URI transparente para que nunca se muestre el marco roto durante el fundido.
    const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

    // Alt bilingüe: se resuelve con el <html lang> del documento.
    const isES = (document.documentElement.lang || '').toLowerCase().startsWith('es');

    // [ruta de escritorio, ruta móvil (opcional), texto alternativo]
    // Las dos primeras posiciones son FIJAS por requerimiento de marca:
    //   1) Washington, D.C. (Capitolio)
    //   2) Ciudad de México (Ángel de la Independencia)
    // Se muestran así en cada carga y al reiniciar el ciclo.
    const fixedSlides = [
        [
            'images/banner/pexels-cristianloayza-39720751.png',
            'images/banner/pexels-cristianloayza-39720751-mobile.png',
            isES ? 'Capitolio de los Estados Unidos en Washington, D.C.' : 'United States Capitol in Washington, D.C.'
        ],
        [
            // Ángel de la Independencia (Paseo de la Reforma, CDMX): es la imagen
            // de Ciudad de México que pide la marca en la segunda posición.
            'images/banner/pexels-toledo-339539791.png',
            null,
            isES ? 'Ángel de la Independencia en la Ciudad de México' : 'The Angel of Independence in Mexico City'
        ]
    ];

    // Orden fijo (no aleatorio) de las imágenes de la vuelta, después de las dos
    // fijas. La secuencia cuenta el recorrido del cliente: primero el despacho y
    // la ciudad, después la práctica legal y al final la estrategia global.
    const orderSlides = [
        ['images/banner/pexels-cuenca-67882473.png', isES ? 'Abogados de inmigración en Washington, D.C.' : 'Immigration Lawyers in DC'],
        ['images/banner/pexels-santiagob-7613833.png', isES ? 'Vista panorámica de la Ciudad de México' : 'Mexico City skyline'],
        ['images/banner/pexels-jeswinthomas-1007426.png', isES ? 'Visas de trabajo en EE. UU.' : 'Work Visas in the USA'],
        ['images/banner/pexels-shvets-2570063.png', isES ? 'Empresas y movilidad global' : 'Businesses and Global Mobility'],
        ['images/banner/pexels-mark-direen-622749.png', isES ? 'Residencia permanente por empleo' : 'Green Card through Employment'],
        ['images/banner/pexels-patrick-995765.png', isES ? 'Residencia permanente por familia' : 'Green Card through Family'],
        ['images/banner/pexels-pixabay-161901.png', isES ? 'Estudiar en los Estados Unidos' : 'Studying in the United States'],
        ['images/banner/pexels-natalia-falon-215976.png', isES ? 'Inmigración a los Estados Unidos' : 'Immigration to the United States'],
        ['images/banner/pexels-pixabay-460697.png', isES ? 'Movilidad global hacia EE. UU.' : 'US Global Mobility'],
        ['images/banner/pexels-williamhadley-343550.png', isES ? 'Estrategia legal en EE. UU.' : 'US Legal Strategy']
    ];

    // Posición actual dentro del ciclo: 0 y 1 son las fijas; a partir de 2 se
    // recorre `orderSlides`. Cuando `index` alcanza la longitud total la vuelta
    // terminó y el ciclo reinicia en la posición 0 (Capitolio).
    let index = 0;

    // Vuelta completa, en orden. Es la misma en cada ciclo: no se baraja nada.
    const cycle = fixedSlides.concat(orderSlides);
    const cycleLength = cycle.length;

    // ¿El navegador soporta WebP? Si sí, el carrusel rota con la versión ligera
    // (misma resolución 2400x1350, ~1/8 del peso) y deja el PNG como respaldo.
    const supportsWebP = (function () {
        const canvas = document.createElement('canvas');
        return !!(canvas.getContext && canvas.toDataURL && canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0);
    })();

    function toWebP(path) {
        return supportsWebP ? path.replace(/\.png$/i, '.webp') : path;
    }

    // Devuelve el siguiente slide del ciclo. Al terminar la vuelta regresa a la
    // posición 0 (Capitolio), igual que recargar el home.
    function nextSlideData() {
        if (index >= cycleLength) index = 0;

        const entry = cycle[index];
        const isFixed = index < fixedSlides.length;
        index++;

        // Las fijas traen [src, mobileSrc, alt]; las de `orderSlides`, [src, alt].
        return isFixed
            ? { src: entry[0], mobileSrc: entry[1] || null, alt: entry[2], position: index - 1 }
            : { src: entry[0], mobileSrc: null, alt: entry[1], position: index - 1 };
    }

    // Precarga en segundo plano para que el fundido no muestre huecos.
    const warmup = new Image();
    function warmupNext() {
        const peek = index >= cycleLength ? cycle[0][0] : cycle[index][0];
        warmup.src = toWebP(peek);
    }
    warmupNext();

    // Se ejecuta al empezar cada vuelta (posición 0: Capitolio). El bloque del
    // logo se suscribe aquí para entrar cuando aparece la primera imagen.
    let onCycleStart = null;

    function rotate() {
        const data = nextSlideData();
        const useMobile = !!data.mobileSrc && window.matchMedia('(max-width: 736px)').matches;

        // Reinicio de vuelta: avisa al logo ANTES de pintar la nueva capa, para
        // que su entrada coincida con la aparición de la primera fotografía.
        if (data.position === 0 && typeof onCycleStart === 'function') {
            onCycleStart();
        }

        if (source) {
            // Sin variante móvil: se retira el `srcset` del <source> para que el
            // <img> use su propio `src` (si se dejara una ruta móvil fija, el
            // navegador la elegiría también en escritorio y se vería borroso).
            if (data.mobileSrc) {
                source.setAttribute('srcset', data.mobileSrc);
            } else {
                source.removeAttribute('srcset');
            }
        }

        // En móvil se usa la variante vertical cuando existe; en escritorio,
        // siempre la versión 2400x1350 (evita el recorte y el pixelado).
        const chosen = useMobile ? data.mobileSrc : data.src;
        const nextSrc = toWebP(chosen);

        // FUNDIDO CRUZADO CON DOS CAPAS. Antes se usaba una sola capa y había que
        // bajar su opacidad a 0 durante 1 s antes de cambiar el src: ese era el
        // "frame negro" (se veía el fondo del contenedor).
        // Regla: la capa nueva se inserta SIN `active` (opacity 0), se fuerza
        // reflow y sólo entonces se activa, para que la transición tenga de dónde
        // arrancar. La saliente no pierde `active` hasta que la nueva está lista,
        // así nunca se ve el fondo entre las dos.
        function activate() {
            const outgoing = slide;

            const incoming = document.createElement('img');
            incoming.alt = data.alt;
            incoming.decoding = 'async';
            incoming.onerror = function () {
                incoming.onerror = null;
                incoming.src = chosen;
            };
            incoming.src = nextSrc;
            container.appendChild(incoming);

            // Estado inicial (opacity 0) registrado antes de activar.
            void incoming.offsetWidth;

            const reveal = function () {
                requestAnimationFrame(function () {
                    incoming.classList.add('active');
                    outgoing.classList.remove('active');
                    slide = incoming;
                    // El fondo desenfocado acompaña al cambio de fotografía.
                    const stage = container.parentNode;
                    if (stage && stage.style) stage.style.setProperty('--hero-bg', 'url("' + nextSrc + '")');
                    warmupNext();
                });
            };

            if (incoming.complete && incoming.naturalWidth > 0) {
                reveal();
            } else {
                incoming.addEventListener('load', reveal, { once: true });
            }

            // La capa saliente se retira al terminar el cruce (1 s).
            window.setTimeout(function () {
                if (outgoing.parentNode) outgoing.parentNode.removeChild(outgoing);
            }, 1100);
        }

        // Se espera a que la imagen esté decodificada: si tarda, el fundido espera;
        // si ya está en caché, arranca de inmediato (antes había un setTimeout ciego).
        function swap() {
            // Misma imagen que ya se muestra (primer fundido desde el <img> del
            // HTML): no se reasigna el src, así no hay repintado ni parpadeo.
            if (slide.getAttribute('src') === nextSrc && slide.complete && slide.naturalWidth > 0) {
                slide.classList.add('active');
                slide.alt = data.alt;
                const stage = container.parentNode;
                if (stage && stage.style) stage.style.setProperty('--hero-bg', 'url("' + nextSrc + '")');
                warmupNext();
                return;
            }

            activate();
        }

        swap();
    }

    // El intervalo arranca cuando el documento está listo (`load`), con un tope
    // de 2.5 s: mientras GTM y Calendly cargan el hilo está ocupado y el primer
    // cambio se percibía congelado, pero un recurso de terceros colgado no debe
    // dejar el carrusel detenido (el logo se libera al mismo tiempo).
    function startCarousel() {
        rotate();
        window.setInterval(rotate, SLIDE_MS);
    }

    // El bloque del logo se engancha al inicio de cada vuelta.
    if (typeof window.__heroOnCycleStart === 'function') {
        window.__heroOnCycleStart(function (fn) { onCycleStart = fn; });
    }
    window.__heroCycleLength = cycleLength;

    if (document.readyState === 'complete') {
        window.setTimeout(startCarousel, 0);
    } else {
        let carouselStarted = false;
        const bootCarousel = function () {
            if (carouselStarted) return;
            carouselStarted = true;
            startCarousel();
        };
        window.addEventListener('load', bootCarousel, { once: true });
        window.setTimeout(bootCarousel, 2500);
    }

})();




	}	
);
	



(function(){
    // Configuración del texto
    const textFrames = [
        { id: 'frame1' },
        { id: 'frame2' },
        { id: 'frame3' },
    ];

    // Configuración de las imágenes de fondo
    const backgroundImages = document.querySelectorAll('#dynamicBanner .background-carousel img');
    let textIndex = 0;
    let bgIndex = 0;
    let bgOrder = []; // Array que guardará el orden aleatorio

    // Función para barajar un array (algoritmo de Fisher-Yates)
    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]]; // Intercambio
        }
        return array;
    }

    // Función para generar un nuevo orden aleatorio
    function generateRandomOrder() {
        const indices = [...Array(backgroundImages.length).keys()]; // [0, 1, 2, 3, 4, ...]
        bgOrder = shuffleArray(indices);
        bgIndex = 0; // Reiniciamos el índice
    }

    // Función para mostrar el texto actual
    function showTextFrame(index) {
        textFrames.forEach((frame, i) => {
            const p = document.getElementById(frame.id);
            if (i === index) {
                p.classList.add('active');
            } else {
                p.classList.remove('active');
            }
        });
    }

    // Función para mostrar la imagen de fondo actual
    function showBackgroundFrame(index) {
        backgroundImages.forEach((img, i) => {
            if (i === bgOrder[index]) { // ¡Mostramos la imagen según el orden aleatorio!
                img.classList.add('active');
            } else {
                img.classList.remove('active');
            }
        });
    }

    // Función para avanzar al siguiente frame
    function nextFrame(){
        // Avanzar texto
        textIndex++;
        if(textIndex >= textFrames.length) textIndex = 0;
        showTextFrame(textIndex);

        // Avanzar imagen de fondo
        bgIndex++;
        if(bgIndex >= bgOrder.length) {
            generateRandomOrder(); // Generamos un nuevo orden cuando se acaba el actual
        }
        showBackgroundFrame(bgIndex);
    }

    // Iniciar el carrusel
    generateRandomOrder(); // ¡Generamos el primer orden aleatorio!
    showTextFrame(0); // Mostrar el primer texto
    showBackgroundFrame(0); // Mostrar la primera imagen (según el orden aleatorio)
    setInterval(nextFrame, 4500); // Cambiar cada 4.5 segundos
})();





  document.addEventListener('DOMContentLoaded', function () {
    const currentPath = window.location.pathname;
    const currentHash = window.location.hash;

    // Normalizar la ruta (eliminar / al final si existe)
    const normalizedPath = currentPath.endsWith('/') ? currentPath.slice(0, -1) : currentPath;

    // Detectar si estamos en la página en español
    const isSpanishPage = normalizedPath.endsWith('index-ES.html');
    // Detectar si estamos en inglés (misma página con #one)
    const isEnglish = currentHash === '#one' && !isSpanishPage;

    const enLink = document.querySelector('.lang-option[data-lang="en"]');
    const esLink = document.querySelector('.lang-option[data-lang="es"]');

    // Activar subrayado según el contexto
    if (isEnglish) {
      enLink.querySelector('.lang-underline').style.opacity = '1';
    } else {
      esLink.querySelector('.lang-underline').style.opacity = '1';
    }

    // Comportamiento del botón EN
    if (enLink) {
      enLink.addEventListener('click', function(e) {
        if (isSpanishPage) {
          // Estamos en index-ES.html → redirigir a index.html#one
          window.location.href = 'index.html#one';
        } else {
          // Estamos en index.html → hacer scroll suave
          e.preventDefault();
          const target = document.querySelector('#one');
          if (target) {
            window.scrollTo({
              top: target.offsetTop - 60, // ajusta si tienes header fijo
              behavior: 'smooth'
            });
            history.pushState(null, '', '#one');
            // Actualizar estado visual
            enLink.querySelector('.lang-underline').style.opacity = '1';
            esLink.querySelector('.lang-underline').style.opacity = '0';
          }
        }
      });
    }

    // Comportamiento del botón ES (siempre redirige)
    if (esLink) {
      esLink.addEventListener('click', function() {
        // Si ya estás en index-ES.html, no hace falta redirigir, pero por consistencia lo dejamos
        window.location.href = 'index-ES.html';
      });
    }
  });

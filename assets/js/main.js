document.getElementById('year').textContent = new Date().getFullYear();

(function($) {

	var $window = $(window),
		$body = $('body'),
		$header = $('#header'),
		$titleBar = null,
		$nav = $('#nav'),
		$wrapper = $('#wrapper');

	// Play initial animations on page load.
		$window.on('load', function() {
			window.setTimeout(function() {
				$body.removeClass('is-preload');
			}, 100);
		});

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



// === CÓDIGO CORREGIDO PARA EL CARRUSEL ALEATORIO ===
document.addEventListener('DOMContentLoaded', function() {
	const heroSection = document.getElementById('hero-section');
	let animationPhase = 1;

	// Animación del logo: entrada atenuada -> pausa (cuadrado balanceándose) -> fundido de salida -> pausa oculta
	// Duraciones alineadas con las transiciones CSS (ver .logo-animation-* en main.css).
	// Nota: los paths del SVG llevan opacity:0 inline; para que el logo quede formado en reposo
	// se reintroduce la animación de entrada (con fill-mode both) en lugar de cambiar la clase.
	function replayLogoIn() {
		heroSection.classList.remove('logo-animation-active', 'logo-animation-rest', 'logo-animation-out');
		// fuerza un reflow para que el navegador reinicie las animaciones
		void heroSection.offsetWidth;
		heroSection.classList.add('logo-animation-active');
	}

	function cycleLogoAnimation() {
		if (animationPhase === 1) {
			// 1) ENTRADA: desplazamiento mínimo + aparición progresiva
			replayLogoIn();
			animationPhase = 2;
			// la entrada termina en ~1.2s; se deja colchón para que el logo quede formado
			setTimeout(cycleLogoAnimation, 1400);
		} else if (animationPhase === 2) {
			// 2) PAUSA VISIBLE: logo quieto y el cuadrado se balancea
			heroSection.classList.remove('logo-animation-active', 'logo-animation-out');
			heroSection.classList.add('logo-animation-rest');
			animationPhase = 3;
			setTimeout(cycleLogoAnimation, 8000);
		} else if (animationPhase === 3) {
			// 3) SALIDA: sólo fundido, sin desplazamiento ni cascada marcada
			heroSection.classList.remove('logo-animation-active', 'logo-animation-rest');
			heroSection.classList.add('logo-animation-out');
			animationPhase = 4;
			// la salida termina en ~0.75s
			setTimeout(cycleLogoAnimation, 900);
		} else if (animationPhase === 4) {
			// 4) PAUSA OCULTO y reinicia el ciclo
			heroSection.classList.remove('logo-animation-active', 'logo-animation-rest', 'logo-animation-out');
			animationPhase = 1;
			setTimeout(cycleLogoAnimation, 1500);
		}
	}
	setTimeout(cycleLogoAnimation, 500);

	// === CARRUSEL DEL HERO: ORDEN FIJO (Capitolio -> CDMX) + ALEATORIO ===
	// Ciclo completo, idéntico en cada vuelta:
	//   1) Capitolio de EE. UU. (Washington, D.C.)  — posición fija 0
	//   2) Ciudad de México                          — posición fija 1
	//   3..12) Las demás imágenes en orden aleatorio, cada una UNA sola vez.
	// Al agotarse el mazo se VUELVE A LA POSICIÓN 0 y se rebaraja: el ciclo se
	// reinicia como si se refrescara la página, pero sin recargar el documento.
	// Compatible con <picture> (art direction): en móvil se usa la versión vertical.
(function() {
    const container = document.querySelector('.hero-carousel');
    if (!container) return;

    const slide = container.querySelector('img');
    if (!slide) return;

    const picture = slide.closest('picture');
    const source = picture ? picture.querySelector('source') : null;

    // Data URI transparente para que nunca se muestre el marco roto durante el fundido.
    const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

    // Alt bilingüe: se resuelve con el <html lang> del documento.
    const isES = (document.documentElement.lang || '').toLowerCase().startsWith('es');

    // [ruta de escritorio, ruta móvil (opcional), texto alternativo]
    // Las dos primeras posiciones son FIJAS por requerimiento de marca:
    //   1) Washington, D.C. (Capitolio)  2) Ciudad de México
    // Se muestran así en cada carga y al reiniciar el ciclo.
    const fixedSlides = [
        [
            'images/banner/pexels-cristianloayza-39720751.png',
            'images/banner/pexels-cristianloayza-39720751-mobile.png',
            isES ? 'Capitolio de los Estados Unidos en Washington, D.C.' : 'United States Capitol in Washington, D.C.'
        ],
        [
            'images/banner/pexels-santiagob-7613833.png',
            'images/banner/pexels-santiagob-7613833-mobile.png',
            isES ? 'Vista panorámica de la Ciudad de México' : 'Mexico City skyline'
        ]
    ];

    const randomSlides = [
        ['images/banner/pexels-cuenca-67882473.png', isES ? 'Abogados de inmigración en Washington, D.C.' : 'Immigration Lawyers in DC'],
        ['images/banner/pexels-jeswinthomas-1007426.png', isES ? 'Visas de trabajo en EE. UU.' : 'Work Visas in the USA'],
        ['images/banner/pexels-mark-direen-622749.png', isES ? 'Residencia permanente por empleo' : 'Green Card through Employment'],
        ['images/banner/pexels-patrick-995765.png', isES ? 'Residencia permanente por familia' : 'Green Card through Family'],
        ['images/banner/pexels-pixabay-161901.png', isES ? 'Estudiar en los Estados Unidos' : 'Studying in the United States'],
        ['images/banner/pexels-toledo-339539791.png', isES ? 'Visas de inversión y EB-5' : 'Investment and EB-5 Visas'],
        ['images/banner/pexels-shvets-2570063.png', isES ? 'Empresas y movilidad global' : 'Businesses and Global Mobility'],
        ['images/banner/pexels-natalia-falon-215976.png', isES ? 'Inmigración a los Estados Unidos' : 'Immigration to the United States'],
        ['images/banner/pexels-pixabay-460697.png', isES ? 'Movilidad global hacia EE. UU.' : 'US Global Mobility'],
        ['images/banner/pexels-williamhadley-343550.png', isES ? 'Estrategia legal en EE. UU.' : 'US Legal Strategy']
    ];

    // Posición actual dentro del ciclo: 0 y 1 son las fijas; a partir de 2 se
    // recorre `randomQueue`. Cuando `index` alcanza `fixedSlides.length +
    // randomSlides.length` la vuelta terminó y el ciclo se reinicia.
    let index = 0;

    // ¿El navegador soporta WebP? Si sí, el carrusel rota con la versión ligera
    // (misma resolución 2400x1350, ~1/8 del peso) y deja el PNG como respaldo.
    const supportsWebP = (function () {
        const canvas = document.createElement('canvas');
        return !!(canvas.getContext && canvas.toDataURL && canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0);
    })();

    function toWebP(path) {
        return supportsWebP ? path.replace(/\.png$/i, '.webp') : path;
    }

    function shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    // Mazo de una sola vuelta: se rebaraja cada vez que se agota, de modo que
    // ninguna imagen aleatoria se repite antes de haber salido todas.
    let randomQueue = shuffle([...randomSlides]);

    // Devuelve el siguiente slide del ciclo. Al terminar la vuelta regresa a la
    // posición 0 (Capitolio) con un mazo nuevo, igual que recargar el home.
    function nextSlideData() {
        const cycleLength = fixedSlides.length + randomSlides.length;

        if (index >= cycleLength) {
            // Nueva vuelta: se rebaraja y se vuelve al principio del ciclo.
            randomQueue = shuffle([...randomSlides]);
            index = 0;
        }

        if (index < fixedSlides.length) {
            const [src, mobileSrc, alt] = fixedSlides[index];
            index++;
            return { src, mobileSrc, alt };
        }

        // El mazo ya está barajado para esta vuelta; shift() no puede fallar
        // porque `index` nunca supera `cycleLength` sin pasar por el reinicio.
        const [src, alt] = randomQueue.shift();
        index++;
        return { src, mobileSrc: null, alt };
    }

    // Precarga en segundo plano para que el fundido no muestre huecos.
    const warmup = new Image();
    function warmupNext() {
        const cycleLength = fixedSlides.length + randomSlides.length;
        // Si la vuelta terminó, el siguiente será la posición 0 del ciclo nuevo.
        const peek = index >= cycleLength
            ? fixedSlides[0][0]
            : (index < fixedSlides.length ? fixedSlides[index][0] : randomQueue[0][0]);
        warmup.src = toWebP(peek);
    }
    warmupNext();

    function rotate() {
        const data = nextSlideData();
        const useMobile = !!data.mobileSrc && window.matchMedia('(max-width: 736px)').matches;

        if (source) {
            // Sin variante móvil: se retira el `srcset` del <source> para que el
            // <img> use su propio `src` (si se dejara una ruta móvil fija, el
            // navegador la elegiría también en escritorio y se vería borroso).
            if (useMobile) {
                source.setAttribute('srcset', data.mobileSrc);
            } else if (data.mobileSrc) {
                source.setAttribute('srcset', data.mobileSrc);
            } else {
                source.removeAttribute('srcset');
            }
        }

        slide.classList.remove('active');
        slide.alt = data.alt;

        const swap = () => {
            // En móvil se usa la variante vertical cuando existe; en escritorio,
            // siempre la versión 2400x1350 (evita el recorte y el pixelado).
            const chosen = useMobile ? data.mobileSrc : data.src;
            slide.src = toWebP(chosen);
            // Red de seguridad: si el WebP faltara, se vuelve al PNG original.
            slide.onerror = function () {
                slide.onerror = null;
                slide.src = chosen;
            };
            slide.classList.add('active');
            warmupNext();
        };

        // 1s de fundido (coincide con la transición CSS de .hero-carousel img)
        window.setTimeout(swap, 1000);
    }

    window.setInterval(rotate, 5500);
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

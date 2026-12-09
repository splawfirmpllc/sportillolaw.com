# SP LAW FIRM PLLC | Sportillo Law

Sitio web corporativo bilingüe (EN/ES) de **SP LAW FIRM PLLC**, despacho legal con sede en Washington, D.C. especializado en derecho empresarial e inmigratorio de EE. UU. Desarrollo orientado a claridad, rendimiento y SEO técnico, con experiencia centrada en el usuario y accesibilidad.

## 🎯 Áreas de Práctica
- **Inmigración para emprendedores e inversionistas:** E-2, L-1, EB-5 e International Entrepreneur Parole.
- **Residencia permanente (LPR):** por familia y por empleo.
- **Visas de trabajo:** H-1B, L-1, O-1 y TN.
- **Visas de estudiante:** F-1, CPT y OPT.
- **Inmigración corporativa:** planeación estratégica, cumplimiento y movilidad global.

## 🛠 Tech Stack
- **Core:** HTML5 semántico, CSS3 (arquitectura modular) y JavaScript (ES6+).
- **Interfaz:** diseño responsivo mobile-first, tipografía fluida y componentes progresivos.
- **Animación:** carrusel de hero con logo animado por CSS keyframes (cascada de entrada/salida y balanceo del monograma).
- **Analítica:** Google Tag Manager (`GTM-NCDJM2XT`) presente en todas las páginas.
- **SEO:** metadatos por página, canonical, `hreflang` EN/ES, Open Graph y datos estructurados `LegalService` (schema.org).

## ✨ Características Clave
- **Bilingüe nativo:** versiones EN (`index.html`) y ES (`index-ES.html`) con `hreflang` y selector de idioma.
- **Rendimiento:** activos optimizados, carga diferida de recursos y CSS crítico embebido en páginas legales.
- **Cumplimiento:** Aviso de Privacidad y Términos y Condiciones en ambos idiomas.
- **Seguridad y confianza:** guía anti-phishing en los Términos (dominio oficial y canales verificados).
- **Accesibilidad:** estructura semántica, `alt` descriptivos y contraste de color.

## 📂 Estructura del Proyecto
- `/assets`: CSS modular (`/css`), JavaScript (`/js`) y tipografías (`/webfonts`).
- `/images`: activos gráficos optimizados (`/banner`, `/dynamic`).
- `/email`: firmas de correo (autocontenidas, sin dependencias externas).
- `index.html` · `index-ES.html`: páginas principales (EN/ES).
- `privacy.html` · `privacidad.html`: Avisos de Privacidad.
- `terms.html` · `terms-ES.html`: Términos y Condiciones.
- `robots.txt`, `sitemap.xml`, `manifest.json`, `browserconfig.xml`, `.nojekyll`.

## 🚀 Despliegue
Sitio estático servido desde **GitHub Pages**:
<https://splawfirmpllc.github.io/sportillolaw.com/index.html>

El archivo `.nojekyll` desactiva el procesamiento de Jekyll para servir los
archivos tal cual.

> **Dominio personalizado: pendiente.** No hay `CNAME` en este repo (se retiró el
> 2026-12-09) para que el sitio se sirva sólo por la URL de `github.io` mientras
> se aprueban las actualizaciones. El DNS de `sportillolaw.com` sigue apuntando
> al hosting anterior. Cuando se apruebe: restaurar `CNAME` con
> `sportillolaw.com`, cambiar los `A` del ápice a las cuatro IPs de GitHub
> Pages, poner `www` como `CNAME` a `splawfirmpllc.github.io` y activar
> **Enforce HTTPS**. Los comandos exactos están en
> `config/docs/comandos.md` §7.5 del monorepo `_asis`.

> ⚠️ **Este directorio no es un repo git propio.** Se publica por `rsync` a un
> clon aparte; ejecutar `git add` desde aquí operaría sobre el monorepo
> `_asis`. Ver el encabezado de `.gitignore`.

## 📝 Créditos
- **Desarrollo:** Alán Meza Chávez
- **Fotografía:** todas las imágenes son de **Pexels** y se usan conforme a la [Licencia de Pexels](https://www.pexels.com/license/), que **no exige atribución**. Por buena práctica y transparencia, en los Términos y Condiciones (sección 4) se acredita a **cada autor con enlace a su obra original**: Cristian Loayza, Akshay Kumar, Santiago B, Cuenca, Jeswin Thomas, Mark Direen, Patrick, Pixabay, Toledo, Shvets, Natalia Falon, William Hadley, RDNE Stock project, Kampus Production, The Coach Space, Fedetoom, BBSO, Edward Jenner, Olly y Visitalmaty.
- **Recursos con atribución obligatoria:** si se incorporan assets de **Magnific / Freepik** («free for commercial use with attribution»), deberán acreditarse autor y enlace en la misma sección de los Términos.

---

© 2026 SP LAW FIRM PLLC. Todos los derechos reservados. Los textos, materiales, marca y logotipos son propiedad de SP Law Firm PLLC.

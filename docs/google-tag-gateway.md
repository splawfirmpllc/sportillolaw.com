# Google tag gateway for advertisers — Requisitos y estado

> Documento técnico para **SP LAW FIRM PLLC** (sportillolaw.com).
> Objetivo: medir visitas en **todas** las páginas del sitio con infraestructura first-party.

## 1. Qué es

**Google tag gateway for advertisers** permite servir el tag de Google y enviar mediciones
desde **tu propio dominio** (first-party), usando tu infraestructura (CDN, balanceador o
servidor web propio). Esto reduce interacciones de terceros y mejora la medición.

**Flujo:** navegador → tu dominio (proxy) → servicios de Google.

## 2. Requisitos técnicos

| Requisito | Detalle |
|---|---|
| **Infraestructura con proxy** | CDN, balanceador o servidor web capaz de **reenviar peticiones** (reverse proxy) a los endpoints de Google. |
| **Dominio personalizado** | Un subdominio propio con control de **DNS** (p. ej. `metrics.sportillolaw.com`). |
| **TLS/SSL** | Certificado válido para ese subdominio. |
| **Configuración en Tag Manager** | Alta del gateway (self-service o in-UI) y publicación del contenedor. |
| **Carga first-party** | El tag/contenedor debe cargarse desde el dominio propio. |

## 3. Limitación en el alojamiento actual

> ⚠️ **No es implementable en GitHub Pages ni en hosting compartido (InfinityFree).**

Ambos servicios son **hosting estático sin capacidad de reverse-proxy** ni control de DNS
para subdominios con proxy. Por tanto, **Google tag gateway no puede activarse ahí**.

## 4. Opciones viables

### Opción A — CDN delante del sitio (recomendada)
1. Sitio en GitHub Pages (static) con dominio propio.
2. **Cloudflare** (u otra CDN) delante del dominio: permite *proxy* y **Workers/Transform Rules**
   para reenviar el path de medición.
3. Crear el **subdominio** del gateway con registro proxy (naranja en Cloudflare).
4. En **Tag Manager**: configurar el gateway (self-service) y republicar el contenedor.
5. Verificar en GTM (modo preview) y en Analytics que las peticiones salen por el dominio propio.

### Opción B — Server-side tagging (VPS)
1. Contratar un **VPS** (p. ej. Google Cloud, DigitalOcean).
2. Desplegar un **contenedor de servidor** de Tag Manager.
3. Configurar el dominio/subdominio del servidor de tagging con TLS.
4. Enlazar el contenedor web con el de servidor y publicar.

## 5. Estado actual del sitio

- ✅ **Google Tag Manager (`GTM-NCDJM2XT`) instalado en TODAS las páginas**
  (`index.html`, `index-ES.html`, `privacy.html`, `privacidad.html`, `terms.html`, `terms-ES.html`).
  Esto ya permite **analítica básica de visitas** en todo el sitio, con el contenedor existente.
- ⏳ **Google tag gateway**: pendiente; requiere cambiar a infraestructura con proxy
  (Opción A o B) al migrar a producción.

## 6. Checklist de implementación (cuando se migre)

- [ ] Elegir CDN con proxy (Cloudflare) **o** VPS con server-side tagging.
- [ ] Crear y validar el subdominio del gateway (DNS + TLS).
- [ ] Configurar reglas de proxy/reenvío.
- [ ] Dar de alta el gateway en Tag Manager y publicar.
- [ ] Validar tráfico first-party en GTM Preview y en Analytics.
- [ ] Documentar y monitorear en Search Console / Analytics.

---

Última actualización: 2026-12-08

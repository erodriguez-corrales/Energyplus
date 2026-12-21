/* Energy+ Network 2027 · main.js
   Orden: ayudantes y tokens → lo funcional (correo, formulario, menú, barra) → ondas →
   Lenis → (sin GSAP o con menos movimiento: termina aquí) → firma y efectos de scroll */
(() => {
  'use strict';

  // ---------- 1. Ayudantes, banderas y tokens ----------
  const d = document, html = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const safe = (fn) => { try { fn(); } catch (e) { console.warn('[energy+]', e); } };

  // Tokens de movimiento: enérgico y preciso (pareja de las variables CSS)
  const M = { ease: 'expo.out', easeIO: 'power3.inOut', pop: 'back.out(1.4)', dur: 0.95, stagger: 0.055, dist: 48, lerp: 0.1 };

  if (!hasGSAP) html.classList.remove('js', 'firma');
  if (RM) html.classList.remove('firma');
  else { gsap.registerPlugin(ScrollTrigger); if (window.SplitText) gsap.registerPlugin(SplitText); ScrollTrigger.config({ ignoreMobileResize: true }); }

  // ---------- 2. Datos del evento ----------
  const CORREO = 'info@energyplusnetwork.com';
  const EVENTO = 'Energy+ Network, 13 de abril de 2027, Hyatt Centric, Ciudad de Guatemala';
  const INICIO = Date.parse('2027-04-13T08:00:00-06:00');

  safe(() => { const a = $('[data-anio]'); if (a) a.textContent = new Date().getFullYear(); });

  // Cuenta regresiva calculada en el navegador (nunca escrita fija)
  safe(() => {
    const el = $('[data-cuenta]');
    if (!el) return;
    if (INICIO - Date.now() <= 0) el.innerHTML = '<b>Primera edición en curso</b>';
  });

  // Reloj: días, horas, minutos y segundos hasta las 8:00 am del 13 de abril de 2027 (hora de Guatemala)
  safe(() => {
    const reloj = $('[data-reloj]');
    if (!reloj) return;
    const n = { d: $('[data-r="d"]', reloj), h: $('[data-r="h"]', reloj), m: $('[data-r="m"]', reloj), s: $('[data-r="s"]', reloj) };
    const dos = (v) => String(v).padStart(2, '0');
    let ultimoS = -1;
    const tic = () => {
      const falta = Math.max(0, INICIO - Date.now());
      const t = Math.floor(falta / 1000);
      const s = t % 60, m = Math.floor(t / 60) % 60, h = Math.floor(t / 3600) % 24, d = Math.floor(t / 86400);
      n.d.textContent = d; n.h.textContent = dos(h); n.m.textContent = dos(m); n.s.textContent = dos(s);
      if (!RM && s !== ultimoS && ultimoS !== -1 && n.s.animate) {
        n.s.animate([{ transform: 'translateY(-30%)', opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)' });
      }
      ultimoS = s;
      if (falta === 0) { clearInterval(id); reloj.hidden = true; }
    };
    reloj.hidden = false;
    tic();
    const id = setInterval(tic, 1000);
  });

  // ---------- 3. Correos prellenados: cada botón dice desde dónde escriben ----------
  const mailto = (asunto, cuerpo) => 'mailto:' + CORREO + '?subject=' + encodeURIComponent(asunto) + '&body=' + encodeURIComponent(cuerpo);
  const MENSAJES = {
    reserva: (a) => ['Reserva · Energy+ Network 2027', 'Hola, quiero reservar mi lugar para ' + EVENTO + '.\n\nNombre:\nEmpresa:\nCargo:\n\n(Escribo desde: ' + (a.dataset.mailLugar || 'sitio web') + ')'],
    entrada: () => ['Reserva de entrada ($150 USD) · Energy+ Network 2027', 'Hola, quiero reservar mi entrada general de $150 USD para ' + EVENTO + '.\n\nNúmero de entradas:\nNombre:\nEmpresa:\nCargo:\n\n¿Cuáles son los siguientes pasos para el pago?'],
    paquete: (a) => ['Patrocinio ' + a.dataset.paquete + ' · Energy+ Network 2027', 'Hola, nos interesa el paquete ' + a.dataset.paquete + ' (' + a.dataset.precio + ') para ' + EVENTO + '.\n\nEmpresa:\nNombre y cargo:\nTeléfono:\n\n¿Nos comparten los siguientes pasos?'],
    especial: (a) => ['Patrocinio especial: ' + a.dataset.paquete + ' · Energy+ Network 2027', 'Hola, nos interesa el patrocinio especial "' + a.dataset.paquete + '" (' + a.dataset.precio + ') para ' + EVENTO + '.\n\nEmpresa:\nNombre y cargo:\n\n¿Nos comparten los siguientes pasos?'],
    duda: () => ['Duda · Energy+ Network 2027', 'Hola, tengo una duda sobre Energy+ Network:\n\n']
  };
  safe(() => {
    $$('[data-mail]').forEach((a) => {
      const f = MENSAJES[a.dataset.mail];
      if (f) { const [s, b] = f(a); a.href = mailto(s, b); }
    });
  });

  // ---------- 4. Formulario: arma el correo con lo que la persona llenó ----------
  safe(() => {
    const form = $('[data-form]');
    if (!form) return;
    const err = $('[data-error]', form);
    const boton = $('[data-form-boton]', form);
    const actualizar = () => {
      const tipo = form.elements.tipo.value;
      $$('[data-solo]', form).forEach((c) => { c.hidden = c.dataset.solo !== tipo; });
      boton.textContent = tipo === 'patrocinador' ? 'Quiero ser patrocinador' : 'Reserve su lugar';
    };
    form.addEventListener('change', (e) => { if (e.target.name === 'tipo') actualizar(); });
    actualizar();
    // Los botones de "Patrocinar" que llevan al formulario no existen; los paquetes abren su propio correo.
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = form.elements;
      const faltan = ['nombre', 'empresa'].filter((n) => !f[n].value.trim());
      ['nombre', 'empresa'].forEach((n) => f[n].setAttribute('aria-invalid', faltan.includes(n) ? 'true' : 'false'));
      if (faltan.length) { err.hidden = false; f[faltan[0]].focus(); return; }
      err.hidden = true;
      const tipo = f.tipo.value;
      const lineas = [tipo === 'patrocinador'
        ? 'Hola, nos interesa ser patrocinadores de ' + EVENTO + '.'
        : 'Hola, quiero reservar mi lugar para ' + EVENTO + '.', ''];
      const add = (k, v) => { if (v) lineas.push(k + ': ' + v); };
      add('Nombre', f.nombre.value.trim());
      add('Empresa', f.empresa.value.trim());
      add('Cargo', f.cargo.value.trim());
      if (tipo === 'asistente') add('Entradas', f.entradas.value);
      else add('Paquete de interés', f.paquete.value);
      if (f.mensaje.value.trim()) { lineas.push('', f.mensaje.value.trim()); }
      lineas.push('', '(Enviado desde el formulario del sitio)');
      const asunto = (tipo === 'patrocinador' ? 'Patrocinio' : 'Reserva') + ' · ' + f.empresa.value.trim() + ' · Energy+ Network 2027';
      window.location.href = mailto(asunto, lineas.join('\n'));
    });
  });

  // Copiar el correo
  safe(() => {
    $$('[data-copiar]').forEach((b) => b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(b.dataset.copiar); b.textContent = 'Copiado'; }
      catch (e) { b.textContent = b.dataset.copiar; }
      setTimeout(() => { b.textContent = 'Copiar correo'; }, 2200);
    }));
  });

  // ---------- 5. Lenis (scroll suave) ----------
  let lenis = null;
  safe(() => {
    if (hasGSAP && !RM && window.Lenis && M.lerp) {
      lenis = new Lenis({ lerp: M.lerp, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }
  });
  const irA = (el, instant) => {
    if (lenis) lenis.scrollTo(el, { offset: -70, duration: instant ? 0 : 1.4, immediate: !!instant });
    else el.scrollIntoView({ behavior: RM || instant ? 'auto' : 'smooth' });
  };

  // ---------- 6. Menú móvil ----------
  const menuBtn = $('[data-menu-abrir]'), menu = $('[data-menu]');
  const cerrarMenu = () => { if (!menu || menu.hidden) return; menu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.querySelector('.sr-only').textContent = 'Abrir menú'; lenis && lenis.start(); };
  safe(() => {
    if (!menuBtn || !menu) return;
    menuBtn.addEventListener('click', () => {
      const abrir = menu.hidden;
      if (!abrir) return cerrarMenu();
      menu.hidden = false; menuBtn.setAttribute('aria-expanded', 'true'); menuBtn.querySelector('.sr-only').textContent = 'Cerrar menú';
      lenis && lenis.stop();
      const a = $('a', menu); a && a.focus();
    });
    d.addEventListener('keydown', (e) => { if (e.key === 'Escape') { cerrarMenu(); } });
  });

  // Anclas internas suaves
  safe(() => {
    d.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const hash = a.getAttribute('href');
      const el = hash.length > 1 && d.getElementById(hash.slice(1));
      if (!el) return;
      e.preventDefault();
      cerrarMenu();
      irA(el);
      history.replaceState(null, '', hash);
    });
  });

  // ---------- 7. Navegación sólida y barra fija del celular ----------
  safe(() => {
    const nav = $('[data-nav]'), barra = $('[data-barra]'), portada = $('[data-portada]'), contacto = $('[data-contacto]');
    let pasoPortada = false, enContacto = false;
    const pintar = () => { barra && barra.classList.toggle('is-visible', pasoPortada && !enContacto); };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { pasoPortada = !e.isIntersecting; pintar(); }, { rootMargin: '-80px 0px 0px 0px' }).observe(portada);
      const solida = () => nav.classList.toggle('is-solida', window.scrollY > 24);
      window.addEventListener('scroll', solida, { passive: true }); solida();
      new IntersectionObserver(([e]) => { enContacto = e.isIntersecting; pintar(); }, { threshold: 0.05 }).observe(contacto);
      const pie = $('[data-pie]');
      pie && new IntersectionObserver(([e]) => { if (e.isIntersecting) { enContacto = true; pintar(); } }, { threshold: 0.01 }).observe(pie);
    }
  });

  // ---------- 8. Haz de ondas (canvas) ----------
  const crearOndas = (canvas, opts = {}) => {
    const ctx = canvas.getContext('2d');
    const o = Object.assign({ n: 22, amp: 0.16, base: 0.68, speed: 0.22, alpha: 0.55, spread: 0.22 }, opts);
    let w = 0, h = 0, t = 0, progreso = 1, visible = true;
    const puntero = { x: -9999, y: -9999, f: 0 };
    const medir = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const pintar = () => {
      ctx.clearRect(0, 0, w, h);
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, 'rgba(11,228,75,0)'); grad.addColorStop(0.25, '#0BE44B'); grad.addColorStop(1, '#02AC82');
      ctx.strokeStyle = grad;
      const xMax = w * progreso, paso = Math.max(6, w / 140);
      for (let i = 0; i < o.n; i++) {
        const k = i / (o.n - 1);
        ctx.globalAlpha = o.alpha * (0.25 + 0.75 * Math.sin(Math.PI * k));
        ctx.lineWidth = 0.6 + 0.9 * Math.sin(Math.PI * k);
        ctx.beginPath();
        for (let x = 0; x <= xMax + paso; x += paso) {
          const u = x / w;
          const abre = 0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, u * 1.1));
          let y = h * o.base
            + Math.sin(u * 5.2 + t * o.speed * 6 + k * 1.6) * h * o.amp * abre
            + Math.sin(u * 2.1 - t * o.speed * 3 + k * 0.9) * h * o.amp * 0.5
            + (k - 0.5) * h * o.spread * abre;
          if (puntero.f > 0.01) {
            const dx = x - puntero.x, dy = y - puntero.y, dist = Math.hypot(dx, dy);
            y += Math.exp(-(dist * dist) / 9000) * 26 * puntero.f * Math.sign(dy || 1);
          }
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };
    medir();
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { medir(); pintar(); }, 120); });
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
    if (FINE && opts.mouse) {
      const zona = canvas.parentElement;
      zona.addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); puntero.x = e.clientX - r.left; puntero.y = e.clientY - r.top; puntero.f = 1; });
      zona.addEventListener('pointerleave', () => { puntero.f = 0; });
    }
    pintar();
    return {
      set progreso(v) { progreso = v; if (RM || !hasGSAP) pintar(); }, get progreso() { return progreso; },
      tick(dt) { if (visible) { t += dt; pintar(); } }
    };
  };
  const ondas = {};
  safe(() => {
    $$('[data-ondas]').forEach((c) => {
      const tipo = c.dataset.ondas;
      const cfg = tipo === 'portada' ? { mouse: true }
        : tipo === 'publico' ? { n: 18, amp: 0.12, base: 0.82, alpha: 0.45, speed: 0.16 }
        : { n: 20, amp: 0.14, base: 0.88, alpha: 0.4, speed: 0.18, mouse: true };
      ondas[tipo] = crearOndas(c, cfg);
    });
  });

  // ---------- 8b. Cifras: la chispa del Platino descubre cada número, una tarjeta tras otra ----------
  safe(() => {
    const tarjetas = $$('[data-chispa]');
    if (!tarjetas.length) return;
    const encender = () => tarjetas.forEach((t, i) => setTimeout(() => t.classList.add('is-play'), RM ? 0 : i * 380));
    if (RM || !('IntersectionObserver' in window)) { encender(); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { encender(); io.disconnect(); } }, { threshold: 0.45 });
    io.observe(tarjetas[0].closest('.cifras__grid'));
  });

  // ---------- 9. Fotos del speaker: carrusel ----------
  // Flechas, rayitas, deslizar con el dedo o el mouse y teclas ← →. Avanza solo cada 4 s mientras se ve;
  // se detiene al interactuar o con el mouse encima. Con "Reducir movimiento" no avanza solo.
  const marco = $('[data-fotos]'), pista = $('[data-pista]'), puntosBox = $('[data-puntos]');
  let fotos = [], puntos = [], fotoActual = 0;
  const leerFotos = () => {
    fotos = pista ? $$('.speaker__foto', pista) : [];
    puntos = puntosBox ? $$('button', puntosBox) : [];
    if (marco) marco.classList.toggle('is-una', fotos.length < 2);
  };
  const mostrarFoto = (i) => {
    const n = fotos.length;
    if (!n) return;
    i = ((i % n) + n) % n;
    fotoActual = i;
    if (pista) pista.style.transform = 'translateX(' + (-100 * i) + '%)';
    fotos.forEach((f, k) => { f.classList.toggle('is-on', k === i); f.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
    puntos.forEach((p, k) => { p.classList.toggle('is-on', k === i); p.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
  };
  // Cambia el juego de fotos (lo usa la barra de speakers)
  const montarFotos = (html) => {
    if (!pista) return;
    pista.classList.add('is-arrastre');
    pista.innerHTML = html;
    const n = $$('.speaker__foto', pista).length;
    if (puntosBox) puntosBox.innerHTML = n > 1 ? Array.from({ length: n }, (_, k) => '<button type="button" aria-label="Ver foto ' + (k + 1) + ' de ' + n + '" aria-pressed="false"></button>').join('') : '';
    $$('img', pista).forEach((im) => { im.loading = 'eager'; });
    leerFotos();
    mostrarFoto(0);
    void pista.offsetWidth;
    pista.classList.remove('is-arrastre');
  };
  leerFotos();
  safe(() => {
    if (!marco || !pista) return;
    let auto = null, visible = false, encima = false, tocado = false;
    const parar = () => { clearInterval(auto); auto = null; };
    const arrancar = () => { parar(); if (!RM && visible && !encima && !tocado) auto = setInterval(() => { if (fotos.length > 1) mostrarFoto(fotoActual + 1); }, 4000); };
    const usuario = (i) => { tocado = true; parar(); mostrarFoto(i); };
    puntosBox && puntosBox.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) usuario(puntos.indexOf(b)); });
    const ant = $('[data-foto-ant]'), sig = $('[data-foto-sig]');
    ant && ant.addEventListener('click', () => usuario(fotoActual - 1));
    sig && sig.addEventListener('click', () => usuario(fotoActual + 1));
    marco.addEventListener('keydown', (e) => {
      if (fotos.length < 2) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); usuario(fotoActual - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); usuario(fotoActual + 1); }
    });
    // Deslizar
    let x0 = null, y0 = 0, dx = 0, ancho = 1;
    marco.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') || fotos.length < 2) return;
      x0 = e.clientX; y0 = e.clientY; dx = 0; ancho = marco.clientWidth;
    });
    marco.addEventListener('pointermove', (e) => {
      if (x0 === null) return;
      dx = e.clientX - x0;
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - y0)) return;
      pista.classList.add('is-arrastre');
      pista.style.transform = 'translateX(calc(' + (-100 * fotoActual) + '% + ' + dx + 'px))';
    });
    const soltar = () => {
      if (x0 === null) return;
      pista.classList.remove('is-arrastre');
      if (Math.abs(dx) > Math.min(60, ancho * 0.15)) usuario(fotoActual + (dx < 0 ? 1 : -1));
      else mostrarFoto(fotoActual);
      x0 = null; dx = 0;
    };
    marco.addEventListener('pointerup', soltar);
    marco.addEventListener('pointercancel', soltar);
    marco.addEventListener('pointerleave', () => { soltar(); encima = false; arrancar(); });
    marco.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { encima = true; parar(); } });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? arrancar() : parar(); }, { threshold: 0.6 }).observe(marco);
    }
    d.addEventListener('visibilitychange', () => { d.hidden ? parar() : arrancar(); });
    marco.tabIndex = 0;
    mostrarFoto(0);
  });

  // ---------- 9b. Barra de speakers ----------
  // Pasar el cursor (o tocar) un nombre cambia la foto y el texto: la foto se cierra y se abre con la
  // forma del "+" y el texto sale hacia arriba y entra desde abajo. Al salir de la barra vuelve al
  // último speaker confirmado que se vio. Con "Reducir movimiento" el cambio es inmediato.
  // Además rota sola entre los confirmados cada 2 s (ver "Rotación" abajo).
  safe(() => {
    const lista = $('[data-sp-lista]'), texto = $('[data-sp-texto]'), ventana = $('[data-ventana]');
    if (!lista || !texto || !ventana || !pista) return;
    const botones = $$('[data-sp]', lista);
    // El primero de la lista (el botón con is-on): se toma del HTML de la página (sin las marcas de los revelados de scroll)
    const limpio = (el) => { const c = el.cloneNode(true); $$('[data-reveal],[data-split],[data-chips]', c).forEach((n) => { n.removeAttribute('data-reveal'); n.removeAttribute('data-split'); n.removeAttribute('data-chips'); n.removeAttribute('style'); }); return c.innerHTML; };
    const primero = botones.find((b) => b.classList.contains('is-on')) || botones[0];
    const datos = { [primero.dataset.sp]: { fotos: pista.innerHTML, texto: limpio(texto), nombre: $('.sp__nombre', primero).textContent } };
    const MAS = '<path pathLength="1" d="M100 0H200V100H300V200A100 100 0 0 0 200 300H100V200H0V100A100 100 0 0 0 100 0Z"/>';
    const leer = (b) => {
      const id = b.dataset.sp;
      if (id === 'pronto') {
        const tema = b.dataset.tema || 'Energy+ Talk', num = b.dataset.num || '';
        return {
          fotos: '<div class="speaker__foto speaker__foto--pronto is-on"><svg viewBox="-6 -6 312 312" aria-hidden="true">' + MAS + '</svg></div>',
          texto: '<p class="ceja"><svg viewBox="0 0 300 300" aria-hidden="true"><use href="#mas"/></svg>' + tema + ' · Speaker ' + num + ' de 8</p>' +
            '<h2 id="t-speaker">Por anunciar</h2><p class="speaker__rol">Próximamente</p>' +
            '<div><p>Estamos confirmando a quienes completarán el line-up de la primera edición de Energy+ Network. Muy pronto anunciaremos su nombre.</p></div>',
          nombre: 'Speaker por anunciar'
        };
      }
      if (!datos[id]) {
        const tf = d.getElementById('sp-' + id + '-fotos'), tt = d.getElementById('sp-' + id + '-texto');
        if (!tf || !tt) return null;
        datos[id] = { fotos: tf.innerHTML, texto: tt.innerHTML, nombre: $('.sp__nombre', b).textContent };
      }
      return datos[id];
    };
    const mas = (t, l) => 'polygon(' + [[-t, -l], [t, -l], [t, -t], [l, -t], [l, t], [t, t], [t, l], [-t, l], [-t, t], [-l, t], [-l, -t], [-t, -t]]
      .map(([x, y]) => 'calc(50% + ' + x + '%) calc(50% + ' + y + '%)').join(',') + ')';
    let mostrado = botones.find((b) => b.classList.contains('is-on')) || botones[0];
    let fijo = mostrado, objetivo = mostrado, ocupado = false;
    const marcar = (b) => botones.forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    const poner = (b) => {
      const info = leer(b);
      if (!info) return;
      montarFotos(info.fotos);
      texto.innerHTML = info.texto;
      if (marco) marco.setAttribute('aria-label', 'Fotos de ' + info.nombre);
    };
    const correr = async () => {
      if (ocupado) return;
      ocupado = true;
      while (objetivo !== mostrado) {
        const b = objetivo;
        marcar(b);
        if (RM || !ventana.animate) { poner(b); mostrado = b; ajustarLista(); continue; }
        const hijos = [...texto.children];
        await Promise.all([
          ventana.animate([{ clipPath: mas(80, 80) }, { clipPath: mas(6, 64), offset: 0.55 }, { clipPath: mas(0, 0) }], { duration: 420, easing: 'cubic-bezier(.7,0,.84,0)', fill: 'forwards' }).finished,
          ...hijos.map((h, i) => h.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-14px)' }], { duration: 260, delay: i * 30, easing: 'cubic-bezier(.7,0,.84,0)', fill: 'forwards' }).finished)
        ]);
        poner(b);
        mostrado = b;
        ajustarLista();
        const nuevos = [...texto.children];
        nuevos.forEach((h, i) => h.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 120 + i * 70, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
        await ventana.animate([{ clipPath: mas(0, 0) }, { clipPath: mas(5, 64), offset: 0.42 }, { clipPath: mas(80, 80) }], { duration: 900, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' }).finished;
      }
      ocupado = false;
      programar();
    };
    const ir = (b) => { objetivo = b; if (b.dataset.sp !== 'pronto') fijo = b; correr(); };
    // Rotación: cada speaker confirmado se queda 2 s en pantalla y pasa solo al siguiente.
    // Sigue corriendo aunque el cursor esté sobre la foto o la biografía; solo se pausa mientras el cursor
    // está sobre la barra de nombres (allí el usuario elige), con el foco del teclado y cuando la foto no se ve.
    const ROTA = 2000;
    const confirmados = botones.filter((b) => b.dataset.sp !== 'pronto');
    const grid = lista.closest('.speaker__grid') || lista;
    let reloj = null, visible = false, encimaSec = false, focoSec = false;
    function callar() { clearTimeout(reloj); reloj = null; botones.forEach((x) => x.classList.remove('is-cuenta')); }
    function programar() {
      callar();
      if (confirmados.length < 2 || !visible || encimaSec || focoSec || d.hidden || ocupado) return;
      const b = mostrado;
      void b.offsetWidth;
      b.classList.add('is-cuenta');
      reloj = setTimeout(() => {
        b.classList.remove('is-cuenta');
        const i = confirmados.indexOf(fijo);
        ir(confirmados[(i + 1) % confirmados.length]);
      }, ROTA);
    }
    const barra = lista.closest('.speaker__lista') || lista;
    barra.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { encimaSec = true; callar(); } });
    barra.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { encimaSec = false; programar(); } });
    grid.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) { focoSec = true; callar(); } });
    grid.addEventListener('focusout', (e) => { if (!grid.contains(e.relatedTarget)) { focoSec = false; programar(); } });
    d.addEventListener('visibilitychange', () => { d.hidden ? callar() : programar(); });
    if ('IntersectionObserver' in window && marco) {
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? programar() : callar(); }, { threshold: 0.5 }).observe(marco);
    } else { visible = true; programar(); }
    // Altura fija: reserva el alto del speaker con más texto para que la página no salte al cambiar
    // de perfil (se mide con una copia invisible de la sección; se recalcula al cambiar el tamaño).
    // En escritorio: alto mínimo para la columna del texto. En el celular (texto apilado bajo la foto):
    // el espacio que sobra va justo arriba de la barra de nombres, así la foto y la barra no se mueven.
    const altos = new Map();
    let altoMax = 0, margenBase = 0, apilado = false;
    function ajustarLista() {
      const a = altos.get(mostrado);
      const l = lista.closest('.speaker__lista') || lista;
      l.style.marginTop = apilado && a ? (margenBase + altoMax - a) + 'px' : '';
    }
    const medir = () => {
      const l = lista.closest('.speaker__lista') || lista;
      grid.style.minHeight = ''; texto.style.minHeight = ''; l.style.marginTop = '';
      apilado = getComputedStyle(texto).display === 'contents';
      margenBase = parseFloat(getComputedStyle(l).marginTop) || 0;
      const clon = grid.cloneNode(true);
      Object.assign(clon.style, { position: 'absolute', visibility: 'hidden', pointerEvents: 'none', width: grid.offsetWidth + 'px', left: '-9999px', top: '0' });
      $$('[id]', clon).forEach((n) => n.removeAttribute('id'));
      const ct = $('[data-sp-texto]', clon);
      grid.parentNode.appendChild(clon);
      let altoTexto = 0;
      altos.clear(); altoMax = 0;
      botones.forEach((b) => {
        const info = leer(b);
        if (!info) return;
        ct.innerHTML = info.texto;
        altos.set(b, clon.offsetHeight);
        altoMax = Math.max(altoMax, clon.offsetHeight);
        altoTexto = Math.max(altoTexto, ct.offsetHeight);
      });
      clon.remove();
      if (!apilado && altoTexto) { texto.style.minHeight = altoTexto + 'px'; grid.style.minHeight = altoMax + 'px'; }
      ajustarLista();
    };
    let tMedir = null;
    medir();
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(medir);
    window.addEventListener('resize', () => { clearTimeout(tMedir); tMedir = setTimeout(medir, 200); });
    let espera = null;
    botones.forEach((b) => {
      b.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(espera); espera = setTimeout(() => ir(b), 90); });
      b.addEventListener('click', () => {
        clearTimeout(espera);
        // En el celular la barra queda debajo del texto: sube hasta la foto para ver el cambio
        if (b !== mostrado && matchMedia('(max-width: 899px)').matches && marco) {
          const y = ($('.ceja', texto) || marco).getBoundingClientRect().top + window.scrollY - 90;
          window.scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' });
        }
        ir(b);
      });
      b.addEventListener('focus', () => { if (b.matches(':focus-visible')) ir(b); });
    });
    lista.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse' || matchMedia('(max-width: 899px)').matches) return; clearTimeout(espera); espera = setTimeout(() => ir(fijo), 250); });
  });
  // Precarga de las siguientes fotos cuando la sección se acerca
  safe(() => {
    const sec = $('[data-speaker]');
    if (!sec || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { $$('img', sec).forEach((im) => { im.loading = 'eager'; }); io.disconnect(); } }, { rootMargin: '600px 0px' });
    io.observe(sec);
  });

  if (!hasGSAP) return;   // sin librerías: todo visible, quieto y funcionando

  if (RM) return;   // menos movimiento: sin firma, sin revelados, ondas quietas

  // Reloj compartido: las ondas fluyen
  gsap.ticker.add((time, delta) => { const dt = Math.min(delta, 50) / 1000; Object.values(ondas).forEach((o) => o.tick(dt)); });

  // ---------- 10. Efectos con mouse ----------
  if (FINE) safe(() => {
    $$('[data-magnetico]').forEach((b) => {
      const x = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3.out' }), y = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3.out' });
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.12); y((e.clientY - r.top - r.height / 2) * 0.3); });
      b.addEventListener('pointerleave', () => { x(0); y(0); });
    });
  });

  // ---------- 11. Efectos de scroll ----------
  // Títulos por líneas
  safe(() => {
    if (!window.SplitText) return;
    $$('[data-split]').forEach((el) => {
      SplitText.create(el, {
        type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true,
        onSplit: (s) => gsap.from(s.lines, { yPercent: 110, duration: M.dur, ease: M.ease, stagger: 0.08, scrollTrigger: { trigger: el, start: 'top 86%', once: true } })
      });
    });
  });
  // Revelados discretos
  safe(() => {
    $$('[data-reveal]').forEach((el) => {
      gsap.from(el, { y: M.dist * 0.6, autoAlpha: 0, duration: M.dur, ease: M.ease, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });
  });
  // Pilares: el número se enciende al entrar
  safe(() => {
    $$('.pilar').forEach((p) => {
      gsap.from(p, { y: 24, autoAlpha: 0, duration: M.dur, ease: M.ease, scrollTrigger: { trigger: p, start: 'top 88%', once: true, onEnter: () => p.classList.add('is-on') } });
    });
  });
  // Cifras que cuentan
  safe(() => {
    $$('[data-count]').forEach((el) => {
      const fin = +el.dataset.count, o = { v: 0 };
      gsap.to(o, { v: fin, duration: 1.6, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(o.v); },
        scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });
  });
  // Cápsulas: nodos que se conectan
  safe(() => {
    $$('[data-capsulas], [data-chips]').forEach((g) => {
      gsap.from(g.children, { scale: 0.7, autoAlpha: 0, duration: 0.6, ease: M.pop, stagger: 0.045, scrollTrigger: { trigger: g, start: 'top 88%', once: true } });
    });
  });
  // Ondas de fondo que se dibujan con el scroll
  safe(() => {
    ['publico', 'contacto'].forEach((k) => {
      const o = ondas[k]; if (!o) return;
      const c = $('[data-ondas="' + k + '"]');
      gsap.fromTo(o, { progreso: 0 }, { progreso: 1, ease: 'none', scrollTrigger: { trigger: c.parentElement, start: 'top 85%', end: 'center 50%', scrub: true } });
    });
  });
  // Rima de la firma en el pie: el "+" se dibuja y se enciende
  safe(() => {
    const p = $('.pie__trazo'); if (!p) return;
    gsap.set(p, { strokeDasharray: 1, strokeDashoffset: 1, fillOpacity: 0 });
    gsap.timeline({ scrollTrigger: { trigger: '[data-pie]', start: 'top 80%', once: true } })
      .to(p, { strokeDashoffset: 0, duration: 1.2, ease: M.easeIO })
      .to(p, { fillOpacity: 1, duration: 0.5, ease: 'none' }, '-=0.25');
  });

  // ---------- 12. La firma: la corriente teje el "+" y lo enciende ----------
  const firmaPortada = () => {
    const titulo = $('[data-titulo]');
    const split = window.SplitText ? SplitText.create(titulo, { type: 'lines', mask: 'lines', linesClass: 'ln' }) : null;
    const lineas = $$('[data-mas-lineas] path');
    const o = ondas.portada;
    const tl = gsap.timeline({ defaults: { ease: M.ease } });
    tl.set('[data-portada] [data-pieza]', { autoAlpha: 0, y: M.dist * 0.5 })
      .set(split ? split.lines : titulo, { yPercent: 110 })
      .set(lineas, { strokeDasharray: '1 2', strokeDashoffset: 1, opacity: 1 })   // el hueco de 2 asegura que nada asome antes de tiempo
      .set('[data-mas-lleno]', { opacity: 0, scale: 0.9, transformOrigin: '50% 50%' })
      .set('[data-mas-texto]', { opacity: 0 })
      .set('[data-cta-mas]', { scale: 0, rotate: -90, transformOrigin: '50% 50%' })
      .call(() => html.classList.remove('firma'));
    // 0.0 s  la corriente cruza la pantalla (primera pasada más rápida; luego fluye a su ritmo normal)
    // 0.85 s la corriente ya cruzó: las líneas tejen el "+"
    // 1.45 s el "+" se enciende · el titular y los textos entran desde 0.45 s
    const CRUCE = 0.9, TEJE = 0.85;
    if (o) tl.set(o, { progreso: 0 }, 0).to(o, { progreso: 1, duration: CRUCE, ease: 'power2.out' }, 0);
    tl.to(lineas, { strokeDashoffset: 0, duration: 0.75, ease: M.easeIO, stagger: 0.05 }, TEJE)
      .to('[data-mas-lleno]', { opacity: 1, scale: 1, duration: 0.6, ease: M.pop }, TEJE + 0.6)
      .to(lineas, { opacity: 0.35, duration: 0.5, ease: 'none' }, TEJE + 0.7)
      .to('[data-mas-texto]', { opacity: 1, duration: 0.35, ease: 'none' }, TEJE + 0.85)
      .to('[data-portada] .ceja', { autoAlpha: 1, y: 0, duration: M.dur }, 0.45)
      .to(split ? split.lines : titulo, { yPercent: 0, duration: M.dur, stagger: 0.08 }, 0.55)
      .to('[data-portada] [data-pieza]:not(.ceja)', { autoAlpha: 1, y: 0, duration: M.dur * 0.9, stagger: M.stagger * 1.6 }, 0.9)
      .to('[data-cta-mas]', { scale: 1, rotate: 0, duration: 0.6, ease: M.pop }, TEJE + 1.05);
    // Se salta con un toque o una tecla
    const saltar = () => { if (tl.isActive()) tl.progress(1); };
    d.addEventListener('pointerdown', saltar, { once: true });
    d.addEventListener('keydown', saltar, { once: true });
    d.addEventListener('wheel', saltar, { once: true, passive: true });
    return tl;
  };

  // Arranque: espera las letras como máximo 1.2 s
  safe(() => {
    Promise.race([d.fonts ? d.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 1200))])
      .then(() => {
        safe(firmaPortada);
        ScrollTrigger.refresh();
        if (location.hash.length > 1) { const el = d.getElementById(location.hash.slice(1)); if (el) setTimeout(() => irA(el, true), 50); }
      });
  });
})();

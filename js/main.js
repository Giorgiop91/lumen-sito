(function () {
  'use strict';
  var C = window.REGENERIS || {}, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.from((r || document).querySelectorAll(s)); };
  var fermo = matchMedia('(prefers-reduced-motion: reduce)').matches, lenis = null;

  // Contatti da config.js
  $$('[data-dato]').forEach(function (e) { if (C[e.dataset.dato]) e.textContent = C[e.dataset.dato]; });

  // Se una foto non si carica resta il fondo scuro, senza icona rotta
  $$('img[data-foto]').forEach(function (i) {
    var via = function () { i.style.visibility = 'hidden'; };
    i.addEventListener('error', via); if (i.complete && !i.naturalWidth) via();
  });

  // Video: partono solo quando si vedono; con movimento ridotto o risparmio dati resta la foto
  var risparmio = navigator.connection && navigator.connection.saveData;
  if (!fermo && !risparmio && 'IntersectionObserver' in window) {
    var occhio = new IntersectionObserver(function (l) {
      l.forEach(function (x) {
        var v = x.target;
        if (!x.isIntersecting) { v.pause(); return; }
        if (!v.src) { v.addEventListener('playing', function () { v.classList.add('on'); }); v.addEventListener('error', function () { v.classList.remove('on'); }); v.src = v.dataset.src; }
        var p = v.play(); if (p) p.catch(function () {});
      });
    }, { rootMargin: '200px' });
    $$('[data-video]').forEach(function (v) { v.muted = true; occhio.observe(v); });
  }

  // Menu telefono
  var menu = $('#menu'), apri = $('.testa .apri');
  function mostra(on) {
    menu.classList.toggle('on', on); menu.setAttribute('aria-hidden', String(!on)); apri.setAttribute('aria-expanded', String(on));
    if (lenis) lenis[on ? 'stop' : 'start'](); document.body.style.overflow = on ? 'hidden' : '';
    (on ? $('.apri', menu) : apri).focus({ preventScroll: true });
  }
  apri.addEventListener('click', function () { mostra(true); });
  $('.apri', menu).addEventListener('click', function () { mostra(false); });
  menu.addEventListener('keydown', function (e) { if (e.key === 'Escape') mostra(false); });

  // Prenotazione: agenda online se c'è, altrimenti riepilogo e WhatsApp
  var barra = $('#barra'), dlg = $('#riepilogo');
  function prenota(servizio) {
    if (servizio) barra.servizio.value = servizio;
    if (C.agenda) { window.open(C.agenda, '_blank', 'noopener'); return; }
    var righe = [['Richiesta', barra.servizio.value], ['Prima volta', barra.paziente.value], ['Quando', barra.quando.value]];
    var dl = $('dl', dlg); dl.textContent = '';
    righe.forEach(function (r) { var d = document.createElement('div'), a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = r[0]; b.textContent = r[1]; d.append(a, b); dl.append(d); });
    $('#invia').hidden = !C.whatsapp; $('#invia').style.display = C.whatsapp ? '' : 'none';
    $('#nota').textContent = C.whatsapp ? 'Ti rispondiamo per fissare giorno e ora. Non scrivere dati clinici nel messaggio.' : 'Bozza: qui si collegheranno WhatsApp o l’agenda online.';
    if (C.whatsapp) $('#invia').href = 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent('Buongiorno Regeneris, vorrei prenotare.\n' + righe.map(function (r) { return r.join(': '); }).join('\n'));
    dlg.showModal();
  }
  barra.addEventListener('submit', function (e) { e.preventDefault(); prenota(); });
  $$('[data-prenota]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); prenota(b.dataset.prenota); }); });
  $('.chiudi', dlg).addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

  // Testata: si nasconde scendendo, torna salendo
  var testa = $('.testa'), prima = 0;
  addEventListener('scroll', function () {
    var y = scrollY; testa.classList.toggle('piena', y > 60);
    if (Math.abs(y - prima) > 6) { testa.classList.toggle('via', y > prima && y > 500); prima = y; }
  }, { passive: true });

  // Percorsi da scorrere
  var nastro = $('.nastro'), frecce = $$('.frecce button');
  function passo() { return $('.carta', nastro).offsetWidth + 20; }
  function stato() { frecce[0].disabled = nastro.scrollLeft < 40; frecce[1].disabled = nastro.scrollLeft > nastro.scrollWidth - nastro.clientWidth - 8; }
  frecce.forEach(function (b) { b.addEventListener('click', function () { nastro.scrollBy({ left: b.dataset.dir * passo(), behavior: fermo ? 'auto' : 'smooth' }); }); });
  nastro.addEventListener('scroll', stato, { passive: true }); addEventListener('resize', stato); stato();

  // Un solo punto aperto alla volta
  var det = $$('.apri-chiudi details');
  det.forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) det.forEach(function (o) { if (o !== d) o.open = false; }); if (window.ScrollTrigger) ScrollTrigger.refresh(); }); });

  function vai(a) {
    a.addEventListener('click', function (e) {
      var h = a.getAttribute('href'); if (a.hasAttribute('data-prenota')) return;
      var m = h === '#' ? document.body : $(h); if (!m) return; e.preventDefault();
      if (menu.classList.contains('on')) mostra(false);
      if (lenis) lenis.scrollTo(h === '#' ? 0 : m); else m.scrollIntoView();
    });
  }
  $$('a[href^="#"]').forEach(vai);

  if (fermo || !window.gsap || !window.ScrollTrigger) { $$('.passi li').forEach(function (l) { l.classList.add('on'); }); return; }

  // Animazioni: Lenis (scorrimento), GSAP con ScrollTrigger e SplitText
  gsap.registerPlugin(ScrollTrigger, SplitText);
  if (window.Lenis) { lenis = new Lenis({ lerp: .11 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(function (t) { lenis.raf(t * 1000); }); gsap.ticker.lagSmoothing(0); }

  function avvia() {
    // apertura
    gsap.from('.apertura .foto', { scale: 1.14, duration: 2.2, ease: 'power3.out' });
    var t = new SplitText('.apertura .t1 span', { type: 'words', mask: 'words' });
    gsap.from(t.words, { yPercent: 105, duration: 1.1, stagger: .07, ease: 'power4.out', delay: .1 });
    gsap.from('.apertura p, .barra', { y: 34, autoAlpha: 0, duration: .9, stagger: .12, ease: 'power3.out', delay: .55 });
    gsap.to('.apertura .foto img', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.apertura', start: 'top top', end: 'bottom top', scrub: true } });
    // la frase si accende parola per parola
    var f = new SplitText('[data-parole]', { type: 'words' });
    gsap.fromTo(f.words, { opacity: .2 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '[data-parole]', start: 'top 78%', end: 'bottom 42%', scrub: true } });
    // titoli
    $$('[data-sale]').forEach(function (h) {
      var s = new SplitText(h, { type: 'lines', mask: 'lines', linesClass: 'linea' });
      gsap.from(s.lines, { yPercent: 105, duration: 1, stagger: .1, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 86%', once: true } });
    });
    $$('[data-parallasse]').forEach(function (i) { gsap.fromTo(i, { scale: 1.16, yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: i.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } }); });
    gsap.from('.punti li', { y: 36, autoAlpha: 0, duration: .8, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '.punti', start: 'top 82%', once: true } });
    gsap.from('.nastro .carta', { x: 130, duration: 1.1, stagger: .07, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: '.nastro', start: 'top 86%', once: true } });
    // fascia video: si apre a tutta larghezza
    gsap.fromTo('.finestra', { clipPath: 'inset(9% 7% round 48px)' }, { clipPath: 'inset(0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.fascia', start: 'top 92%', end: 'top 12%', scrub: true } });
    gsap.from('.finestra .t1 span', { y: 70, autoAlpha: 0, stagger: .16, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.fascia', start: 'top 45%', once: true } });
    gsap.from('.tre .carta', { y: 90, duration: 1, stagger: .1, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: '.tre', start: 'top 88%', once: true } });
    gsap.from('.mosaico .carta', { y: 90, duration: 1, stagger: .1, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: '.mosaico', start: 'top 88%', once: true } });
    // medico tutor
    gsap.from('.filo i', { scaleY: 0, ease: 'none', scrollTrigger: { trigger: '.passi', start: 'top 62%', end: 'bottom 62%', scrub: true } });
    var pila = $$('.pila img');
    $$('.passi li').forEach(function (l, n) { var f = function (on) { l.classList.toggle('on', on); if (n) pila[n].classList.toggle('on', on); }; ScrollTrigger.create({ trigger: l, start: 'top 60%', onEnter: function () { f(true); }, onLeaveBack: function () { f(false); } }); });
    // scritta che scorre, più veloce se scorri
    var giro = gsap.to('.scorre div', { xPercent: -100, duration: 34, ease: 'none', repeat: -1 });
    ScrollTrigger.create({ trigger: '.scorre', start: 'top bottom', end: 'bottom top', onUpdate: function (s) { gsap.to(giro, { timeScale: 1 + Math.min(4, Math.abs(s.getVelocity()) / 500), duration: .3, overwrite: true }); gsap.to(giro, { timeScale: 1, duration: 1.2, delay: .35 }); }, onToggle: function (s) { giro.paused(!s.isActive); } });
    ScrollTrigger.refresh();
  }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(avvia);
})();

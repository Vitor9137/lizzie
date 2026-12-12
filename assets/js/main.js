/* ConverGente · interações do site
   Os palcos animam sozinhos quando aparecem na tela (relógio em rAF que só
   corre com a seção visível) e escrevem variáveis CSS em :root.
   A rolagem cuida apenas da navegação. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const raiz = document.documentElement.style;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const suave = (t) => 1 - Math.pow(1 - t, 3);
  const lerp = (a, b, t) => a + (b - a) * t;
  const vaiVem = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const DPR = Math.min(2, window.devicePixelRatio || 1);

  /* ---------- Configuração ---------- */
  const WA_NUMBER = '5531994458913';
  const WA_DEFAULT = 'Olá! Vim pelo site da ConverGente e gostaria de conversar.';
  // Webhook que entrega o lead para o atendimento comercial e o CRM.
  // Enquanto estiver vazio, o formulário abre o WhatsApp com as respostas.
  const LEAD_ENDPOINT = '';

  const waLink = (msg) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
  $$('[data-wa]').forEach(a => {
    a.href = waLink(a.dataset.wa || WA_DEFAULT);
    a.target = '_blank';
    a.rel = 'noopener';
  });
  $$('.ano').forEach(el => { el.textContent = new Date().getFullYear(); });

  // gerador pseudoaleatório com semente: os desenhos saem iguais a cada visita
  const semente = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

  const COR = {
    tinta: '#2A1A43', off: '#F4F1EC', papel: '#FFFDF8', laranja: '#E66937',
    rosa: '#E65E88', amarelo: '#FCB322', lilas: '#9766BA', verde: '#1F7A5A',
  };

  const prepararCanvas = (cv) => {
    const w = cv.clientWidth, h = cv.clientHeight;
    cv.width = Math.max(1, Math.round(w * DPR));
    cv.height = Math.max(1, Math.round(h * DPR));
    const ctx = cv.getContext('2d');
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    return { ctx, w, h };
  };

  /* ---------- Menu mobile ---------- */
  const burger = $('.burger');
  const menu = $('.menu');
  const toggleMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    menu.setAttribute('aria-hidden', !open);
    if (open) $('.menu__fechar').focus();
  };
  burger.addEventListener('click', () => toggleMenu(!document.body.classList.contains('menu-open')));
  $$('.menu a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));
  $('.menu__fechar').addEventListener('click', () => { toggleMenu(false); burger.focus(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { toggleMenu(false); burger.focus(); }
  });

  /* ---------- Palavra por palavra ---------- */
  $$('[data-words]').forEach(el => {
    let i = 0;
    const percorrer = (no) => {
      [...no.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(t => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'w';
            const s = document.createElement('span');
            s.style.setProperty('--i', i++);
            s.textContent = t;
            w.appendChild(s);
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains('pending')) {
          percorrer(n);
        }
      });
    };
    percorrer(el);
  });

  /* ---------- Entradas: um único observador ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  $$('[data-rev], [data-words], .filme, .footer__gigante, .manifesto').forEach(el => io.observe(el));

  // clip-path esconde a área do próprio elemento, então observamos o pai
  const imgIO = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      $$('.reveal-img', e.target).forEach(el => el.classList.add('is-in'));
      imgIO.unobserve(e.target);
    });
  }, { threshold: 0.1 });
  new Set($$('.reveal-img').map(el => el.parentElement)).forEach(p => imgIO.observe(p));

  /* =========================================================
     CANVAS 1 · Capa: traços que saem da bagunça e convergem
     em três fluxos na foto da Lizziê (o desenho da marca)
     ========================================================= */
  const campo = $('.hero__campo');
  const hero = $('.hero');
  const heroFoto = $('.hero__foto');
  let campoDados = null, campoInicio = 0;

  const montarCampo = () => {
    const { ctx, w, h } = prepararCanvas(campo);
    const rnd = semente(20110);
    const n = w < 700 ? 42 : 78;
    const PTS = 30;
    const cores = [COR.laranja, COR.rosa, COR.amarelo];
    const tracos = [];
    const cr = campo.getBoundingClientRect();
    const fr = heroFoto ? heroFoto.getBoundingClientRect() : { left: w * .7, top: h * .3, width: 0, height: h * .4 };
    const vertical = fr.top - cr.top > h * .45;
    const alvo = vertical
      ? { vertical, x: fr.left - cr.left + fr.width / 2, y: fr.top - cr.top }
      : { vertical, x: fr.left - cr.left, y: fr.top - cr.top + fr.height / 2 };
    for (let i = 0; i < n; i++) {
      const k = i % 3;
      // bagunça: passeio aleatório que rebate nas bordas
      let x = rnd() * w, y = rnd() * h, ang = rnd() * Math.PI * 2;
      const passo = Math.max(w, h) / 26;
      const caos = [];
      for (let j = 0; j < PTS; j++) {
        caos.push([x, y]);
        ang += (rnd() - .5) * 1.8;
        x += Math.cos(ang) * passo; y += Math.sin(ang) * passo;
        if (x < 0 || x > w) { ang = Math.PI - ang; x = clamp(x, 0, w); }
        if (y < 0 || y > h) { ang = -ang; y = clamp(y, 0, h); }
      }
      // ordem: três fluxos que convergem na foto (ao lado no desktop, abaixo no celular)
      const o = rnd() * 2 - 1;
      const ordem = [];
      for (let j = 0; j < PTS; j++) {
        const s = j / (PTS - 1);
        const t = clamp(s / .9);
        const sm = t * t * (3 - 2 * t);
        const abre = o * (30 * (1 - sm) + 3);
        if (alvo.vertical) {
          const x0 = w * [.18, .5, .82][k];
          ordem.push([lerp(x0, alvo.x, sm) + abre, lerp(-h * .02, alvo.y + h * .06, s)]);
        } else {
          const y0 = h * [.2, .5, .8][k];
          ordem.push([lerp(-w * .02, alvo.x + w * .06, s), lerp(y0, alvo.y, sm) + abre]);
        }
      }
      tracos.push({ caos, ordem, cor: cores[k], fase: rnd() * 6.28, alfa: .32 + rnd() * .4, largura: 1 + rnd() * 1.2 });
    }
    campoDados = { ctx, w, h, tracos, PTS };
    const txt = $('.hero__texto');
    if (txt) {
      const tr = txt.getBoundingClientRect();
      const mask = alvo.vertical
        ? (() => { const fim = tr.bottom - cr.top; return `linear-gradient(180deg, rgba(0,0,0,.5) ${fim - 40}px, #000 ${Math.min(alvo.y, fim + 60)}px)`; })()
        : (() => { const fim = tr.right - cr.left; return `linear-gradient(90deg, rgba(0,0,0,.55) ${fim - tr.width * .5}px, #000 ${fim + 24}px)`; })();
      campo.style.webkitMaskImage = mask;
      campo.style.maskImage = mask;
    }
  };

  // legenda da capa: explica, em tempo real, o que os traços estão fazendo
  const CAOS_MS = 2600, ORDEM_MS = 4200;
  const legenda = $('.hero__legenda');
  const faseTxt = legenda && $('.hero__fase', legenda);
  const FASES = [
    'Hoje, cada tarefa corre para um lado, e tudo acaba voltando para você.',
    'Com método, cada coisa encontra seu caminho: processos, pessoas e tecnologia.',
    'Juntas, as três frentes viram uma operação que anda sem depender de você.',
  ];
  let faseLeg = 0, progLeg = '';
  const legendaFase = (f, decorrido) => {
    if (!legenda) return;
    // cada etapa da legenda enche a sua barrinha no ritmo da animação
    const p = [
      clamp(decorrido / CAOS_MS),
      clamp((decorrido - CAOS_MS) / ORDEM_MS),
      clamp((decorrido - CAOS_MS - ORDEM_MS * .97) / 900),
    ].map(v => v.toFixed(3));
    const chave = p.join();
    if (chave !== progLeg) { progLeg = chave; p.forEach((v, i) => legenda.style.setProperty(`--p${i}`, v)); }
    if (f === faseLeg) return;
    faseLeg = f;
    legenda.dataset.fase = f;
    if (reduce) { faseTxt.textContent = FASES[f]; return; }
    faseTxt.classList.add('is-trocando');
    setTimeout(() => { faseTxt.textContent = FASES[faseLeg]; faseTxt.classList.remove('is-trocando'); }, 250);
  };

  const desenharCampo = (tempo) => {
    if (!campoDados) return;
    const { ctx, w, h, tracos, PTS } = campoDados;
    // da bagunça à ordem nos primeiros segundos, sem depender da rolagem
    const decorrido = tempo - campoInicio;
    const e = reduce ? 1 : suave(clamp((decorrido - CAOS_MS) / ORDEM_MS));
    legendaFase(reduce ? 2 : (e < .02 ? 0 : e < .97 ? 1 : 2), reduce ? 1e9 : decorrido);
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = 'round';
    tracos.forEach(tr => {
      const deriva = (1 - e) * 14 + 1.5;
      ctx.beginPath();
      let px, py;
      for (let j = 0; j < PTS; j++) {
        const [cx, cy] = tr.caos[j];
        const [ox, oy] = tr.ordem[j];
        const dx = Math.sin(tempo * .0004 + tr.fase + j * .35) * deriva;
        const dy = Math.cos(tempo * .00033 + tr.fase + j * .29) * deriva;
        const x = lerp(cx, ox, e) + dx, y = lerp(cy, oy, e) + dy;
        if (j === 0) ctx.moveTo(x, y);
        else ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
        px = x; py = y;
      }
      ctx.strokeStyle = tr.cor;
      ctx.globalAlpha = tr.alfa * (.62 + .2 * e);
      ctx.lineWidth = tr.largura;
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
  };

  let campoVisivel = true, campoLoop = false;
  const loopCampo = (t) => {
    desenharCampo(t);
    if (campoVisivel && !reduce) requestAnimationFrame(loopCampo);
    else campoLoop = false;
  };
  const iniciarCampo = () => {
    if (campoLoop || reduce) return;
    campoLoop = true;
    if (!campoInicio) campoInicio = performance.now();
    requestAnimationFrame(loopCampo);
  };
  const rever = $('.hero__rever');
  if (rever) {
    if (reduce) rever.hidden = true;
    rever.addEventListener('click', () => { campoInicio = performance.now(); iniciarCampo(); });
  }
  if (campo) {
    new IntersectionObserver(([e]) => { campoVisivel = e.isIntersecting; if (campoVisivel) iniciarCampo(); }).observe(hero);
  }

  /* =========================================================
     CANVAS 2 · Placas do trilho: fluxograma da bagunça à ordem
     ========================================================= */
  const ROT_PLACA = ['fig. 01 · como está', 'fig. 02 · quem faz', 'fig. 03 · no papel', 'fig. 04 · onde trava', 'fig. 05 · o que medir', 'fig. 06 · quem assume', 'fig. 07 · rodando'];
  const desenharPlaca = (cv) => {
    const ordem = +cv.dataset.ordem;
    const o = suave(ordem / 6);
    const { ctx, w, h } = prepararCanvas(cv);
    const rnd = semente(97 + ordem * 31);
    ctx.clearRect(0, 0, w, h);
    const N = 6;
    const alvo = [[.2, .34], [.5, .34], [.8, .34], [.8, .68], [.5, .68], [.2, .68]];
    const nos = alvo.map(([ax, ay]) => {
      const bx = .14 + rnd() * .72, by = .16 + rnd() * .6;
      return [lerp(bx, ax, o) * w, lerp(by, ay, o) * h];
    });
    const nw = w * .17, nh = h * .14;
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = COR.tinta;
    // fios cruzados da bagunça
    ctx.globalAlpha = (1 - o) * .55;
    for (let i = 0; i < 9; i++) {
      const a = nos[Math.floor(rnd() * N)], b = nos[Math.floor(rnd() * N)];
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.bezierCurveTo(rnd() * w, rnd() * h, rnd() * w, rnd() * h, b[0], b[1]);
      ctx.stroke();
    }
    // fluxo principal: curvas que endireitam
    ctx.globalAlpha = .35 + .65 * o;
    for (let i = 0; i < N - 1; i++) {
      const [x1, y1] = nos[i], [x2, y2] = nos[i + 1];
      const torce = (1 - o) * h * .45;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.bezierCurveTo(x1 + (rnd() - .5) * torce, y1 + (rnd() - .5) * torce, x2 + (rnd() - .5) * torce, y2 + (rnd() - .5) * torce, x2, y2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // caixas
    nos.forEach(([x, y], i) => {
      ctx.beginPath();
      if (i === 2) {
        ctx.moveTo(x, y - nh * .75); ctx.lineTo(x + nw * .45, y); ctx.lineTo(x, y + nh * .75); ctx.lineTo(x - nw * .45, y); ctx.closePath();
      } else {
        ctx.rect(x - nw / 2, y - nh / 2, nw, nh);
      }
      const destaque = (i === 0) || (i === N - 1 && ordem === 6);
      ctx.fillStyle = i === 0 ? COR.tinta : (destaque ? COR.laranja : COR.papel);
      ctx.fill();
      ctx.stroke();
    });
    // rótulo de figura
    ctx.fillStyle = COR.tinta;
    ctx.globalAlpha = .7;
    ctx.font = `400 ${Math.max(8.5, w * .03)}px "Martian Mono", monospace`;
    ctx.fillText(ROT_PLACA[ordem].toUpperCase(), 12, h - 12);
    ctx.globalAlpha = 1;
  };

  /* =========================================================
     CANVAS 3 · Fluxograma do POP
     ========================================================= */
  const fluxoPop = $('.papel__fluxo');
  const desenharFluxoPop = () => {
    if (!fluxoPop) return;
    const { ctx, w, h } = prepararCanvas(fluxoPop);
    const s = w / 400;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.scale(s, h / 200);
    ctx.lineWidth = 1.5 / s;
    ctx.strokeStyle = COR.tinta;
    ctx.fillStyle = COR.tinta;
    const mono = (txt, x, y, tam = 8.5, alinhar = 'left') => {
      ctx.font = `400 ${tam}px "Martian Mono", monospace`;
      ctx.textAlign = alinhar; ctx.fillStyle = COR.tinta; ctx.fillText(txt, x, y);
    };
    const caixa = (x1, x2, txt, fundo, cor) => {
      ctx.beginPath(); ctx.rect(x1, 80, x2 - x1, 40);
      ctx.fillStyle = fundo; ctx.fill(); ctx.stroke();
      ctx.font = '600 11.5px Figtree, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = cor; ctx.fillText(txt, (x1 + x2) / 2, 100.5);
      ctx.textBaseline = 'alphabetic';
    };
    const seta = (x1, y1, x2, y2) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      const a = Math.atan2(y2 - y1, x2 - x1);
      ctx.beginPath(); ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - 7 * Math.cos(a - .45), y2 - 7 * Math.sin(a - .45));
      ctx.lineTo(x2 - 7 * Math.cos(a + .45), y2 - 7 * Math.sin(a + .45));
      ctx.closePath(); ctx.fillStyle = COR.tinta; ctx.fill();
    };
    mono('RAIA · FINANCEIRO', 12, 26);
    mono('FLUXO 014.A', 388, 26, 8.5, 'right');
    ctx.save(); ctx.setLineDash([4, 4]); ctx.globalAlpha = .4;
    ctx.beginPath(); ctx.moveTo(12, 40); ctx.lineTo(388, 40); ctx.stroke(); ctx.restore();
    caixa(12, 82, 'Pedido', COR.tinta, COR.off);
    seta(82, 100, 100, 100);
    caixa(100, 190, 'Conferir dados', COR.papel, COR.tinta);
    seta(190, 100, 208, 100);
    ctx.beginPath(); ctx.moveTo(240, 70); ctx.lineTo(272, 100); ctx.lineTo(240, 130); ctx.lineTo(208, 100); ctx.closePath();
    ctx.fillStyle = COR.papel; ctx.fill(); ctx.stroke();
    ctx.font = '600 11.5px Figtree, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = COR.tinta;
    ctx.fillText('OK?', 240, 100.5); ctx.textBaseline = 'alphabetic';
    seta(272, 100, 292, 100);
    mono('sim', 282, 92, 8, 'center');
    caixa(292, 388, 'Emitir nota', COR.laranja, COR.tinta);
    ctx.beginPath(); ctx.moveTo(240, 130); ctx.lineTo(240, 166); ctx.lineTo(145, 166); ctx.stroke();
    seta(145, 166, 145, 122);
    mono('não: volta e corrige', 194, 182, 8, 'center');
    ctx.restore();
  };

  /* =========================================================
     CANVAS 4 · Curvas de nível das três frentes
     ========================================================= */
  const curvas = $('.frentes__curvas');
  let curvasCtx = null, tempoCurvas = 0;
  const prepararCurvas = () => { if (curvas) curvasCtx = prepararCanvas(curvas); };
  const desenharCurvas = (tempo = tempoCurvas) => {
    if (!curvasCtx) return;
    tempoCurvas = tempo;
    const { ctx, w, h } = curvasCtx;
    const f = tempo / 1000;
    ctx.clearRect(0, 0, w, h);
    // o centro passeia devagar e as ondas correm de dentro para fora
    const cx = w * (w < 700 ? .7 : .74) + Math.sin(f * .13) * w * .02;
    const cy = h * .42 + Math.cos(f * .11) * h * .025;
    const maxR = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) * 1.05;
    const N = 22;
    for (let i = 0; i < N; i++) {
      const r0 = maxR * (i + 1.4) / (N + 1) * (1 + .018 * Math.sin(f * .55 - i * .32));
      const quinta = i % 5 === 4;
      ctx.beginPath();
      for (let k = 0; k <= 180; k++) {
        const t = (k / 180) * Math.PI * 2;
        const r = r0 * (1
          + .13 * Math.sin(3 * t + .7 + i * .05 + f * .16)
          + .07 * Math.sin(5 * t + 2.1 - i * .08 - f * .22)
          + .035 * Math.sin(8 * t + i * .3 + f * .3));
        const x = cx + Math.cos(t) * r * 1.18, y = cy + Math.sin(t) * r * .82;
        if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = quinta ? COR.laranja : COR.tinta;
      ctx.globalAlpha = quinta ? .45 : .13;
      ctx.lineWidth = quinta ? 1.5 : 1;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };

  // logo gigante do rodapé: ocupa exatamente a largura do conteúdo, em qualquer tela
  const palavra = $('.footer__palavra');
  const ajustarPalavra = () => {
    if (!palavra) return;
    // a fonte tem eixo de tamanho óptico: a largura não escala em linha reta, então ajusta em passadas
    const alvo = palavra.parentElement.clientWidth;
    let tam = 100;
    for (let i = 0; i < 4; i++) {
      palavra.style.fontSize = `${tam}px`;
      const larg = palavra.offsetWidth;
      if (!larg) return;
      tam = tam * alvo / larg * .997;
    }
    palavra.style.fontSize = `${tam.toFixed(2)}px`;
  };

  const placas = $$('.placa');
  const desenharTudo = () => {
    ajustarPalavra();
    if (campo) { montarCampo(); desenharCampo(performance.now()); }
    placas.forEach(desenharPlaca);
    desenharFluxoPop();
    prepararCurvas();
    desenharCurvas();
  };
  desenharTudo();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { desenharTudo(); medirTrilho(); onScroll(); });

  /* =========================================================
     PALCOS: cada um toca sozinho quando aparece na tela
     ========================================================= */
  const stage = (nome) => $(`[data-stage="${nome}"]`);
  const st = { trilho: stage('trilho'), pop: stage('pop'), frentes: stage('frentes') };

  // relógio que só anda enquanto toca; quadro(ms) devolve false para encerrar
  const relogio = (quadro) => {
    let id = 0, t = 0, antes = 0, parado = false;
    const passo = (agora) => {
      if (!parado) t += Math.min(agora - antes, 64);
      antes = agora;
      if (quadro(t) === false) { id = 0; return; }
      id = requestAnimationFrame(passo);
    };
    const r = {
      tocar() { if (id) return; antes = performance.now(); id = requestAnimationFrame(passo); },
      parar() { cancelAnimationFrame(id); id = 0; },
      zerar() { r.parar(); t = 0; quadro(0); },
      pausar(v) { parado = v; },
    };
    return r;
  };
  // toca com boa parte da seção na tela; ao sair por completo, chama saiu()
  const vigiar = (el, entrou, saiu) => {
    if (!el) return;
    new IntersectionObserver((es) => es.forEach(e => {
      const visto = e.intersectionRatio >= .3 || e.intersectionRect.height >= innerHeight * .45;
      if (visto) entrou(); else if (!e.isIntersecting) saiu();
    }), { threshold: [0, .1, .2, .3, .45, .6, .8] }).observe(el);
  };

  // 3 · trilho: carrossel que abre da direita para a esquerda quando entra na tela
  const trilho = $('.trilho');
  const setas = $('.trilho__setas');
  let medirTrilho = () => {};
  if (trilho) {
    const [antes, depois] = $$('.trilho__seta');
    const fim = () => Math.max(0, trilho.scrollWidth - trilho.clientWidth);
    const passoCarta = () => { const c = trilho.children; return c.length > 1 ? c[1].offsetLeft - c[0].offsetLeft : trilho.clientWidth; };
    const atualizar = () => {
      const f = fim(), x = trilho.scrollLeft;
      raiz.setProperty('--rail-meter', f ? clamp(x / f).toFixed(4) : '1');
      if (antes) antes.disabled = x <= 2;
      if (depois) depois.disabled = x >= f - 2;
    };
    medirTrilho = () => { if (setas) setas.hidden = fim() <= 2; atualizar(); };
    trilho.addEventListener('scroll', atualizar, { passive: true });
    [antes, depois].forEach(b => b && b.addEventListener('click', () => {
      trilho.scrollBy({ left: +b.dataset.dir * passoCarta(), behavior: reduce ? 'auto' : 'smooth' });
    }));
    trilho.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      trilho.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * passoCarta(), behavior: reduce ? 'auto' : 'smooth' });
    });
    // arrastar com o mouse (no toque, a rolagem nativa já resolve)
    let arraste = null;
    trilho.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      arraste = { x: e.clientX, inicio: trilho.scrollLeft, moveu: false };
    });
    window.addEventListener('pointermove', (e) => {
      if (!arraste) return;
      const dx = e.clientX - arraste.x;
      if (!arraste.moveu && Math.abs(dx) > 4) { arraste.moveu = true; trilho.classList.add('is-arrastando'); }
      if (arraste.moveu) trilho.scrollLeft = arraste.inicio - dx;
    });
    window.addEventListener('pointerup', () => {
      if (!arraste) return;
      const moveu = arraste.moveu; arraste = null;
      if (!moveu) return;
      // solta e encaixa no cartão mais próximo
      const alvo = Math.round(trilho.scrollLeft / passoCarta()) * passoCarta();
      trilho.classList.remove('is-arrastando');
      trilho.scrollTo({ left: Math.min(alvo, fim()), behavior: reduce ? 'auto' : 'smooth' });
    });
    // passeio automático, uma vez só: vai até a última etapa e volta para a primeira.
    // Qualquer toque, arraste, roda do mouse ou seta interrompe e a pessoa assume.
    const IDA = 2300, SEGURA = 450, VOLTA = 1000;
    let passeio = 0;
    const fimReal = () => {
      // offsetLeft ignora o transform da abertura, então dá o fim já com os cartões no lugar
      const c = trilho.children, est = getComputedStyle(trilho);
      if (!c.length) return 0;
      const ult = c[c.length - 1];
      return Math.max(0, ult.offsetLeft + ult.offsetWidth - c[0].offsetLeft
        + parseFloat(est.paddingLeft) + parseFloat(est.paddingRight) - trilho.clientWidth);
    };
    const pararPasseio = () => {
      if (!passeio) return;
      cancelAnimationFrame(passeio); passeio = 0;
      trilho.classList.remove('is-passeio');
    };
    const passear = () => {
      const f = fimReal();
      if (f <= 2) return;
      trilho.classList.add('is-passeio');
      const t0 = performance.now();
      const quadro = (agora) => {
        const t = agora - t0;
        let x;
        if (t < IDA) x = f * vaiVem(t / IDA);
        else if (t < IDA + SEGURA) x = f;
        else if (t < IDA + SEGURA + VOLTA) x = f * (1 - vaiVem((t - IDA - SEGURA) / VOLTA));
        else { trilho.scrollLeft = 0; pararPasseio(); return; }
        trilho.scrollLeft = x;
        passeio = requestAnimationFrame(quadro);
      };
      passeio = requestAnimationFrame(quadro);
    };
    ['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach(ev => trilho.addEventListener(ev, pararPasseio, { passive: true }));
    [antes, depois].forEach(b => b && b.addEventListener('pointerdown', pararPasseio));

    medirTrilho();
    // abre assim que o topo dos cartões entra na tela, sem precisar parar em cima
    if (reduce) trilho.classList.add('is-aberto');
    else new IntersectionObserver((es, o) => es.forEach(e => {
      if (!e.isIntersecting) return;
      trilho.classList.add('is-aberto'); o.disconnect();
      // enquanto os cartões chegam, eles alargam a área rolável: mede de novo no fim
      setTimeout(medirTrilho, 1600);
      // o passeio começa enquanto os últimos cartões ainda chegam: vira um movimento só
      setTimeout(passear, 650);
    }), { rootMargin: '0px 0px -12% 0px' }).observe(trilho);
  }

  // 4 · POP: fases acendem os marcos em sequência; o texto do DOM só muda quando a fase muda
  const marcos = $$('.marco');
  const statusTxt = $('.pop__status-txt');
  const STATUS = ['só na cabeça do dono', 'mapeado com quem executa', 'escrito em POP e fluxograma', 'equipe treinada', 'rodando sem você'];
  const CAMPOS = [
    { el: $('[data-campo-pop="resp"]'), vazio: 'a definir', valor: 'Analista financeiro', fase: 2 },
    { el: $('[data-campo-pop="rev"]'), vazio: 'sem data', valor: '30 dias após a implantação', fase: 3 },
    { el: $('[data-campo-pop="ind"]'), vazio: 'pendente', valor: 'Notas emitidas no mesmo dia', fase: 4 },
  ];
  let faseAtual = -1;
  const aplicarFase = (f) => {
    if (f === faseAtual) return;
    faseAtual = f;
    marcos.forEach((el, i) => el.classList.toggle('is-on', i < f));
    if (statusTxt) statusTxt.textContent = STATUS[f];
    CAMPOS.forEach(c => {
      if (!c.el) return;
      const ok = f >= c.fase;
      c.el.textContent = ok ? c.valor : c.vazio;
      c.el.classList.toggle('is-pendente', !ok);
    });
  };
  const POP_MS = 3200;
  const aplicarPop = (pp) => {
    const entra = suave(seg(pp, 0, .12));
    raiz.setProperty('--packet-alpha', seg(pp, 0, .08).toFixed(3));
    raiz.setProperty('--packet-enter', `${(38 * (1 - entra)).toFixed(2)}px`);
    raiz.setProperty('--packet-scale', (.78 + .22 * suave(seg(pp, 0, .14))).toFixed(4));
    raiz.setProperty('--packet-copy-x', `${(40 * (1 - entra)).toFixed(2)}px`);
    raiz.setProperty('--packet-draw', seg(pp, .12, .36).toFixed(4));
    raiz.setProperty('--packet-meter', pp.toFixed(4));
    raiz.setProperty('--packet-cut', suave(seg(pp, .88, 1)).toFixed(4));
    aplicarFase(Math.min(4, Math.floor(seg(pp, 0, .86) * 4.999)));
  };
  if (reduce) aplicarFase(4);
  else {
    const relPop = relogio((t) => { const pp = clamp(t / POP_MS); aplicarPop(pp); return pp < 1; });
    relPop.zerar();
    vigiar(st.pop, relPop.tocar, relPop.zerar);
  }

  // 5 · frentes: só o fundo se mexe, os três tópicos ficam acesos
  if (curvas && !reduce) {
    const relCurvas = relogio((t) => { desenharCurvas(t); });
    new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) relCurvas.tocar(); else relCurvas.parar(); })).observe(curvas);
  }

  /* ---------- Perguntas: abre e fecha com a altura animada, uma por vez ---------- */
  const faqs = $$('.faq details');
  const CURVA_FAQ = 'cubic-bezier(.65, 0, .35, 1)';
  const movers = faqs.map((d) => {
    const sum = $('summary', d), resp = $('p', d);
    if (d.open) d.classList.add('is-aberto');
    let anim = null, animResp = null;
    const mover = (abrir) => {
      d.classList.toggle('is-aberto', abrir);
      if (reduce) { d.open = abrir; return; }
      const de = d.offsetHeight;
      if (anim) anim.cancel();
      if (animResp) animResp.cancel();
      d.open = true;
      const aberto = d.offsetHeight;
      const fechado = sum.offsetHeight + (d.offsetHeight - d.clientHeight);
      const ate = abrir ? aberto : fechado;
      const dur = Math.round(clamp(Math.abs(ate - de) * 1.6, 360, 620));
      anim = d.animate({ height: [`${de}px`, `${ate}px`] }, { duration: dur, easing: CURVA_FAQ, fill: 'forwards' });
      animResp = abrir
        ? resp.animate({ opacity: [0, 1], transform: ['translateY(-8px)', 'none'] }, { duration: dur, delay: dur * .25, easing: 'cubic-bezier(.2, .7, .2, 1)', fill: 'both' })
        : resp.animate({ opacity: [1, 0] }, { duration: dur * .5, easing: 'ease-out', fill: 'forwards' });
      const esta = anim;
      anim.onfinish = () => {
        if (esta !== anim) return;
        if (!abrir) d.open = false;
        anim.cancel(); anim = null;
        if (animResp) { animResp.cancel(); animResp = null; }
      };
    };
    sum.addEventListener('click', (e) => {
      e.preventDefault();
      const abrir = !d.classList.contains('is-aberto');
      if (abrir) faqs.forEach((o, i) => { if (o !== d && o.classList.contains('is-aberto')) movers[i](false); });
      mover(abrir);
    });
    return mover;
  });

  const nav = $('.nav');
  const waFloat = $('.wa-float');
  const diag = $('#diagnostico');
  const escuros = $$('.escuro');
  // Cabeçalho: some depois de descer um pouco e volta no primeiro movimento para cima.
  // A descida é somada entre quadros, porque rolando devagar cada quadro anda 1 ou 2 px.
  const DESCIDA_PARA_ESCONDER = 24;
  let lastY = scrollY, descida = 0, ticking = false;

  function onScroll() {
    const y = scrollY, vh = innerHeight;

    // navegação
    const delta = y - lastY;
    lastY = y;
    nav.classList.toggle('is-scrolled', y > 20);
    if (delta < 0 || y <= vh * 0.5 || document.body.classList.contains('menu-open')) {
      descida = 0;
      nav.classList.remove('is-hidden');
    } else if (delta > 0) {
      descida += delta;
      if (descida > DESCIDA_PARA_ESCONDER) nav.classList.add('is-hidden');
    }
    const meio = nav.offsetHeight / 2;
    nav.classList.toggle('is-escuro', escuros.some(el => { const r = el.getBoundingClientRect(); return r.top <= meio && r.bottom > meio; }));

    const r = diag.getBoundingClientRect();
    const noForm = r.top < vh * 0.8 && r.bottom > 0;
    waFloat.classList.toggle('is-visible', y > vh * 0.9 && !noForm);
    ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  onScroll();
  iniciarCampo();

  let rz;
  window.addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => { desenharTudo(); medirTrilho(); onScroll(); }, 150);
  });

  const navLinks = $$('.nav__links a');
  const secIO = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      const href = '#' + e.target.id;
      if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('is-ativo', a.getAttribute('href') === href));
      else navLinks.forEach(a => { if (a.getAttribute('href') === href) a.classList.remove('is-ativo'); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  navLinks.forEach(a => { const s = $(a.getAttribute('href')); if (s) secIO.observe(s); });

  /* ---------- Ondas do podcast ---------- */
  const ondas = $('.ondas');
  if (ondas) {
    const rnd = semente(7);
    for (let i = 0; i < 28; i++) {
      const b = document.createElement('i');
      b.style.setProperty('--atraso', `${(-rnd() * 1.2).toFixed(2)}s`);
      ondas.appendChild(b);
    }
  }

  /* ---------- Abas acessíveis (setas do teclado) ---------- */
  const tabs = (lista, onSelect) => {
    const btns = $$('[role="tab"]', lista);
    const select = (i, foco) => {
      btns.forEach((b, k) => {
        const on = k === i;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-selected', on);
        b.tabIndex = on ? 0 : -1;
      });
      if (foco) btns[i].focus();
      onSelect(i, btns[i]);
    };
    btns.forEach((b, i) => {
      b.addEventListener('click', () => select(i, false));
      b.addEventListener('keydown', (e) => {
        const n = btns.length;
        const map = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 };
        if (e.key in map) { e.preventDefault(); select(map[e.key], true); }
      });
    });
    return { select, btns };
  };

  const trocar = (box, fn) => {
    if (reduce) { fn(); return; }
    box.classList.add('is-trocando');
    setTimeout(() => { fn(); box.classList.remove('is-trocando'); }, 220);
  };

  /* ---------- O avesso da operação (diagrama antes/depois) ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs, pai) => {
    const el = document.createElementNS(NS, tag);
    Object.entries(attrs || {}).forEach(([k, v]) => el.setAttribute(k, v));
    if (pai) pai.appendChild(el);
    return el;
  };
  const AREAS = ['Comercial', 'Financeiro', 'Compras', 'Estoque', 'Fiscal', 'Atendimento'];
  // ordem do fluxo no "depois"
  const FLUXO = ['Comercial', 'Compras', 'Estoque', 'Fiscal', 'Financeiro', 'Atendimento'];

  const LAYOUTS = {
    largo: {
      no: { w: 132, h: 54, fonte: 16 },
      dono: { r: 72, fonte: 22, sub: 12, antes: [500, 285], depois: [500, 140] },
      antes: { Comercial: [500, 70], Financeiro: [810, 175], Compras: [810, 395], Estoque: [500, 500], Fiscal: [190, 395], Atendimento: [190, 175] },
      depois: (nome) => [85 + FLUXO.indexOf(nome) * 166, 430],
      eixo: 'x',
      avisos: [{ texto: 'aguardando você', x: 655, y: 230, w: 190 }, { texto: 'parado sem aprovação', x: 345, y: 340, w: 240 }],
      avisoFonte: 11.5, avisoH: 28,
      indicadores: { d: 'M500 212V310M85 310H915' + FLUXO.map((_, i) => `M${85 + i * 166} 310V400`).join(''), rotulo: [512, 272, 'start'], fonte: 12 },
    },
    estreito: {
      no: { w: 124, h: 46, fonte: 14.5 },
      dono: { r: 54, fonte: 18, sub: 10, antes: [180, 330], depois: [180, 58] },
      antes: { Comercial: [180, 60], Financeiro: [290, 190], Compras: [290, 470], Estoque: [180, 600], Fiscal: [70, 470], Atendimento: [70, 190] },
      depois: (nome) => [200, 170 + FLUXO.indexOf(nome) * 90],
      eixo: 'y',
      avisos: [{ texto: 'aguardando você', x: 236, y: 262, w: 150 }, { texto: 'parado', x: 112, y: 402, w: 76 }],
      avisoFonte: 9.5, avisoH: 24,
      indicadores: { d: 'M126 58H40V620' + FLUXO.map((_, i) => `M40 ${170 + i * 90}H134`).join(''), rotulo: [200, 128, 'middle'], fonte: 10 },
    },
  };

  const montarMapa = (svg, L, id) => {
    const defs = svgEl('defs', {}, svg);
    const mk = svgEl('marker', { id: `seta-${id}`, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, defs);
    svgEl('path', { d: 'M0 0L10 5L0 10z', class: 'seta' }, mk);

    const [cx, cy] = L.dono.antes;
    AREAS.forEach(a => {
      const [x, y] = L.antes[a];
      svgEl('path', { d: `M${x} ${y}L${cx} ${cy}`, class: 'fio-antes' }, svg);
    });
    svgEl('path', { d: L.indicadores.d, class: 'fio-depois tracejado' }, svg);
    const rot = svgEl('text', { x: L.indicadores.rotulo[0], y: L.indicadores.rotulo[1], 'text-anchor': L.indicadores.rotulo[2], class: 'rotulo-depois', 'font-size': L.indicadores.fonte }, svg);
    rot.textContent = 'acompanha por indicadores';
    const meio = (L.eixo === 'x' ? L.no.w : L.no.h) / 2;
    for (let i = 0; i < FLUXO.length - 1; i++) {
      const [x1, y1] = L.depois(FLUXO[i]);
      const [x2, y2] = L.depois(FLUXO[i + 1]);
      const d = L.eixo === 'x' ? `M${x1 + meio + 3} ${y1}H${x2 - meio - 7}` : `M${x1} ${y1 + meio + 3}V${y2 - meio - 7}`;
      svgEl('path', { d, class: 'fio-depois', 'marker-end': `url(#seta-${id})` }, svg);
    }
    AREAS.forEach(a => {
      const [ax, ay] = L.antes[a];
      const [dx, dy] = L.depois(a);
      const g = svgEl('g', { class: 'no', style: `--ax:${ax}px;--ay:${ay}px;--dx:${dx}px;--dy:${dy}px` }, svg);
      svgEl('rect', { x: -L.no.w / 2, y: -L.no.h / 2, width: L.no.w, height: L.no.h }, g);
      const t = svgEl('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': L.no.fonte }, g);
      t.textContent = a;
    });
    L.avisos.forEach(v => {
      const g = svgEl('g', { class: 'aviso', transform: `translate(${v.x} ${v.y})` }, svg);
      svgEl('rect', { x: -v.w / 2, y: -L.avisoH / 2, width: v.w, height: L.avisoH }, g);
      const t = svgEl('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': L.avisoFonte }, g);
      t.textContent = v.texto;
    });
    const [dx, dy] = L.dono.depois;
    const g = svgEl('g', { class: 'dono', style: `--ax:${cx}px;--ay:${cy}px;--dx:${dx}px;--dy:${dy}px` }, svg);
    svgEl('circle', { r: L.dono.r }, g);
    const t = svgEl('text', { 'text-anchor': 'middle', y: -L.dono.sub * .35, 'font-size': L.dono.fonte }, g);
    t.textContent = 'Dono';
    const s1 = svgEl('text', { 'text-anchor': 'middle', y: L.dono.fonte * .85, 'font-size': L.dono.sub, class: 'sub sub-antes' }, g);
    s1.textContent = 'aprova tudo';
    const s2 = svgEl('text', { 'text-anchor': 'middle', y: L.dono.fonte * .85, 'font-size': L.dono.sub, class: 'sub sub-depois' }, g);
    s2.textContent = 'lidera';
  };

  const mapa = $('.avesso__mapa');
  if (mapa) {
    montarMapa($('.mapa--largo', mapa), LAYOUTS.largo, 'largo');
    montarMapa($('.mapa--estreito', mapa), LAYOUTS.estreito, 'estreito');
    const chaves = $$('.chave');
    let mexeu = false;
    const setEstado = (estado) => {
      mapa.dataset.estado = estado;
      chaves.forEach(c => {
        const on = c.dataset.estado === estado;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-pressed', on);
      });
    };
    chaves.forEach(c => c.addEventListener('click', () => { mexeu = true; setEstado(c.dataset.estado); }));
    // ao entrar na tela, mostra o antes e vira para o depois sozinho (uma vez)
    new IntersectionObserver(([e], obs) => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      setTimeout(() => { if (!mexeu) setEstado('depois'); }, reduce ? 0 : 2600);
    }, { threshold: 0.55 }).observe(mapa);
  }

  /* ---------- Raio-X ---------- */
  const CASOS = [
    {
      cena: 'Uma indústria tentou implantar o Omie três vezes, com três consultorias diferentes. Nas três, o sistema não saiu do papel.',
      escapa: '[Detalhar com a Lizziê: onde travava a cada tentativa e quanto tempo e dinheiro isso consumiu.]',
      conserto: 'Na quarta tentativa, com a ConverGente, o sistema foi implantado. [Detalhar o que foi feito diferente e o resultado.]',
    },
    {
      cena: '[A cena: holding com várias empresas e um financeiro que (descrever com a Lizziê).]',
      escapa: '[Onde escapava dinheiro ou tempo.]',
      conserto: '[O conserto e o resultado.]',
    },
    {
      cena: '[A cena: rede de locação de equipamentos médicos que (descrever com a Lizziê).]',
      escapa: '[Onde escapava dinheiro ou tempo.]',
      conserto: '[O conserto e o resultado.]',
    },
  ];
  const abas = $('.raiox__abas');
  const tempos = $('#painel-caso');
  if (abas && tempos) {
    tabs(abas, (i, btn) => {
      tempos.setAttribute('aria-labelledby', btn.id);
      trocar(tempos, () => {
        Object.entries(CASOS[i]).forEach(([c, texto]) => { $(`[data-campo="${c}"]`, tempos).textContent = texto; });
      });
    });
  }

  /* ---------- Formulário de diagnóstico ---------- */
  const form = $('#form-diagnostico');
  if (form) {
    const ok = $('.form__ok');
    const erro = $('.form__erro', form);
    const okTexto = $('.form__ok-texto', ok);
    const assunto = $('#f-assunto');

    // links "Quero..." já escolhem o assunto
    $$('[data-assunto]').forEach(a => a.addEventListener('click', () => { assunto.value = a.dataset.assunto; }));

    const valido = () => {
      const nome = form.nome.value.trim();
      const tel = form.whatsapp.value.replace(/\D/g, '');
      form.nome.closest('.campo').classList.toggle('is-erro', !nome);
      form.whatsapp.closest('.campo').classList.toggle('is-erro', tel.length < 10);
      form.nome.setAttribute('aria-invalid', !nome);
      form.whatsapp.setAttribute('aria-invalid', tel.length < 10);
      if (!nome) { form.nome.focus(); return false; }
      if (tel.length < 10) { form.whatsapp.focus(); return false; }
      return true;
    };

    const mensagem = (d) => [
      'Olá! Vim pelo site da ConverGente e quero agendar a conversa de diagnóstico.',
      '',
      `Nome: ${d.nome}`,
      d.empresa ? `Empresa: ${d.empresa}` : null,
      `WhatsApp: ${d.whatsapp}`,
      `Procuro: ${d.assunto}`,
      `Quem aprova quase tudo hoje: ${d.aprova}`,
      `ERP: ${d.erp}`,
      d.dor ? `O que mais trava: ${d.dor}` : null,
    ].filter(l => l !== null).join('\n');

    const mostrarOk = (texto) => {
      okTexto.textContent = texto;
      form.hidden = true;
      ok.hidden = false;
      ok.focus();
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      erro.hidden = valido();
      if (!erro.hidden) return;
      const d = Object.fromEntries(new FormData(form).entries());
      Object.keys(d).forEach(k => { d[k] = String(d[k]).trim(); });
      const botao = $('button[type="submit"]', form);
      botao.disabled = true;

      if (LEAD_ENDPOINT) {
        try {
          const r = await fetch(LEAD_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...d, origem: 'site', pagina: location.href, enviado_em: new Date().toISOString() }),
          });
          if (!r.ok) throw new Error(r.status);
          botao.disabled = false;
          mostrarOk('Daqui a pouco chega uma mensagem no seu WhatsApp pra gente marcar a conversa de diagnóstico.');
          return;
        } catch (_) { /* cai para o WhatsApp abaixo */ }
      }
      window.open(waLink(mensagem(d)), '_blank', 'noopener');
      botao.disabled = false;
      mostrarOk('Abrimos o WhatsApp com as suas respostas. É só tocar em enviar que a gente marca a conversa de diagnóstico.');
    });

    $('.form__de-novo').addEventListener('click', () => {
      form.reset();
      ok.hidden = true;
      form.hidden = false;
      form.nome.focus();
    });
  }
})();

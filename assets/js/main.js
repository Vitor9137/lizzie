/* ConverGente · interações do site */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Configuração ---------- */
  const WA_NUMBER = '5531994458913';
  const WA_DEFAULT = 'Olá! Vim pelo site da ConverGente e gostaria de conversar.';
  // Webhook que entrega o lead para o atendimento comercial e o CRM.
  // Enquanto estiver vazio, o formulário abre o WhatsApp com as respostas.
  const LEAD_ENDPOINT = '';

  const waLink = (msg) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;

  /* ---------- WhatsApp ---------- */
  $$('[data-wa]').forEach(a => {
    a.href = waLink(a.dataset.wa || WA_DEFAULT);
    a.target = '_blank';
    a.rel = 'noopener';
  });

  $$('.ano').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---------- Abertura ---------- */
  requestAnimationFrame(() => setTimeout(() => document.body.classList.add('is-loaded'), 60));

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

  /* ---------- Entrada dos elementos ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
  $$('[data-reveal]').filter(el => !el.closest('.hero')).forEach(el => io.observe(el));

  // clip-path esconde a área do próprio elemento, então observamos o pai
  const imgIO = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      $$('.reveal-img', e.target).forEach(el => el.classList.add('is-in'));
      imgIO.unobserve(e.target);
    });
  }, { threshold: 0.1 });
  new Set($$('.reveal-img').map(el => el.parentElement)).forEach(p => imgIO.observe(p));

  /* ---------- Contadores ---------- */
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const end = parseFloat(el.dataset.count);
      const dur = reduce ? 1 : 1500;
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countIO.unobserve(el);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(el => countIO.observe(el));

  /* ---------- Navegação: fundo, esconder ao descer e item ativo ---------- */
  const nav = $('.nav');
  const waFloat = $('.wa-float');
  const diag = $('#diagnostico');
  // Cabeçalho: some depois de descer um pouco e volta no primeiro movimento para cima.
  // A descida é somada entre quadros, porque rolando devagar (ou no touchpad)
  // cada quadro anda só 1 ou 2 px.
  const DESCIDA_PARA_ESCONDER = 24;
  let lastY = scrollY, descida = 0, ticking = false;
  const onScroll = () => {
    const y = scrollY, vh = innerHeight;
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
    const r = diag.getBoundingClientRect();
    const noForm = r.top < vh * 0.8 && r.bottom > 0;
    waFloat.classList.toggle('is-visible', y > vh * 0.7 && !noForm);
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  const navLinks = $$('.nav__links a');
  const secIO = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      navLinks.forEach(a => a.classList.toggle('is-ativo', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  navLinks.forEach(a => { const s = $(a.getAttribute('href')); if (s) secIO.observe(s); });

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
      dono: { r: 72, fonte: 22, sub: 13, antes: [500, 285], depois: [500, 140] },
      antes: { Comercial: [500, 70], Financeiro: [810, 175], Compras: [810, 395], Estoque: [500, 500], Fiscal: [190, 395], Atendimento: [190, 175] },
      depois: (nome) => [85 + FLUXO.indexOf(nome) * 166, 430],
      eixo: 'x',
      avisos: [{ texto: 'aguardando você', x: 655, y: 230, w: 160 }, { texto: 'parado sem aprovação', x: 345, y: 340, w: 200 }],
      avisoFonte: 13, avisoH: 28,
      indicadores: { d: 'M500 212V310M85 310H915' + FLUXO.map((_, i) => `M${85 + i * 166} 310V400`).join(''), rotulo: [512, 272, 'start'], fonte: 14 },
    },
    estreito: {
      no: { w: 124, h: 46, fonte: 14.5 },
      dono: { r: 54, fonte: 18, sub: 11, antes: [180, 330], depois: [180, 58] },
      antes: { Comercial: [180, 60], Financeiro: [290, 190], Compras: [290, 470], Estoque: [180, 600], Fiscal: [70, 470], Atendimento: [70, 190] },
      depois: (nome) => [200, 170 + FLUXO.indexOf(nome) * 90],
      eixo: 'y',
      avisos: [{ texto: 'aguardando você', x: 240, y: 262, w: 132 }, { texto: 'parado', x: 112, y: 402, w: 76 }],
      avisoFonte: 11, avisoH: 24,
      indicadores: { d: 'M126 58H40V620' + FLUXO.map((_, i) => `M40 ${170 + i * 90}H134`).join(''), rotulo: [200, 128, 'middle'], fonte: 12 },
    },
  };

  const montarMapa = (svg, L, id) => {
    const defs = svgEl('defs', {}, svg);
    const mk = svgEl('marker', { id: `seta-${id}`, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, defs);
    svgEl('path', { d: 'M0 0L10 5L0 10z', class: 'seta' }, mk);

    const [cx, cy] = L.dono.antes;
    // fios do "antes": tudo converge para o dono
    AREAS.forEach(a => {
      const [x, y] = L.antes[a];
      svgEl('path', { d: `M${x} ${y}L${cx} ${cy}`, class: 'fio-antes' }, svg);
    });
    // fios do "depois": indicadores e fluxo entre as áreas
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
    // áreas
    AREAS.forEach(a => {
      const [ax, ay] = L.antes[a];
      const [dx, dy] = L.depois(a);
      const g = svgEl('g', { class: 'no', style: `--ax:${ax}px;--ay:${ay}px;--dx:${dx}px;--dy:${dy}px` }, svg);
      svgEl('rect', { x: -L.no.w / 2, y: -L.no.h / 2, width: L.no.w, height: L.no.h, rx: 10 }, g);
      const t = svgEl('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': L.no.fonte }, g);
      t.textContent = a;
    });
    // avisos do "antes"
    L.avisos.forEach(v => {
      const g = svgEl('g', { class: 'aviso', transform: `translate(${v.x} ${v.y})` }, svg);
      svgEl('rect', { x: -v.w / 2, y: -L.avisoH / 2, width: v.w, height: L.avisoH, rx: L.avisoH / 2 }, g);
      const t = svgEl('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': L.avisoFonte }, g);
      t.textContent = v.texto;
    });
    // dono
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

  /* ---------- Método 360 ---------- */
  const ETAPAS = [
    { titulo: 'Diagnóstico', texto: 'Uma conversa franca sobre onde a operação trava e onde o dinheiro escapa. Saímos dela com escopo, cronograma e orçamento fechados.', entrega: 'Escopo, cronograma e orçamento fechados antes de começar' },
    { titulo: 'Mapeamento', texto: 'Entrevistamos todas as pessoas envolvidas, não só o dono. É assim que aparece o processo real, e não o que está no papel.', entrega: 'Mapa do processo como ele acontece hoje' },
    { titulo: 'POP e fluxograma', texto: 'Cada processo vira procedimento documentado e fluxo desenhado, numa linguagem que a equipe entende e consegue seguir.', entrega: 'POPs e fluxogramas da operação' },
    { titulo: 'Gargalos', texto: 'Identificamos onde trava, quem acumula função e se a pessoa certa está no cargo certo. O olhar é de processo e de comportamento.', entrega: 'Mapa de gargalos e ajuste de papéis' },
    { titulo: 'Indicadores', texto: 'Definimos poucos números que mostram se a rotina está funcionando, sem você precisar perguntar pra ninguém.', entrega: 'Indicadores do processo definidos e acompanhados' },
    { titulo: 'Treinamento', texto: 'A equipe aprende o novo jeito de trabalhar na prática, com quem desenhou o processo junto com ela.', entrega: 'Equipe treinada e responsáveis definidos' },
    { titulo: 'Acompanhamento', texto: 'Ficamos junto enquanto a rotina se firma, ajustando o que for preciso ao longo dos 12 meses de implementação.', entrega: 'Rotina de acompanhamento e 30 dias de suporte pós-projeto' },
  ];
  const trilha = $('.trilha');
  const painel = $('#painel-etapa');
  if (trilha && painel) {
    const barra = $('.painel__progresso i', painel);
    const TEMPO = 7000;
    let timer, auto = !reduce, visivel = false, atual = 0;
    const animarBarra = () => {
      barra.style.transition = 'none';
      barra.style.width = '0';
      if (!auto || !visivel) return;
      void barra.offsetWidth;
      barra.style.transition = `width ${TEMPO}ms linear`;
      barra.style.width = '100%';
    };
    const agendar = () => {
      clearTimeout(timer);
      animarBarra();
      if (auto && visivel) timer = setTimeout(() => t.select((atual + 1) % ETAPAS.length, false), TEMPO);
    };
    const t = tabs(trilha, (i, btn) => {
      atual = i;
      const e = ETAPAS[i];
      trilha.style.setProperty('--p', i / (ETAPAS.length - 1));
      t && t.btns.forEach((b, k) => b.classList.toggle('is-feita', k < i));
      painel.setAttribute('aria-labelledby', btn.id);
      trocar(painel, () => {
        $('.painel__n', painel).textContent = String(i + 1).padStart(2, '0');
        $('.painel__titulo', painel).textContent = e.titulo;
        $('.painel__texto', painel).textContent = e.texto;
        $('.painel__entrega span', painel).textContent = e.entrega;
      });
      agendar();
    });
    // qualquer interação da pessoa desliga a troca automática
    const parar = () => { auto = false; clearTimeout(timer); animarBarra(); };
    t.btns.forEach(b => b.addEventListener('pointerdown', parar));
    trilha.addEventListener('keydown', parar);
    new IntersectionObserver(([e]) => { visivel = e.isIntersecting; agendar(); }, { threshold: 0.4 }).observe(painel);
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
        Object.entries(CASOS[i]).forEach(([campo, texto]) => { $(`[data-campo="${campo}"]`, tempos).textContent = texto; });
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

    // links "Quero..." dos serviços já escolhem o assunto
    $$('[data-assunto]').forEach(a => a.addEventListener('click', () => { assunto.value = a.dataset.assunto; }));

    const valido = () => {
      const nome = form.nome.value.trim();
      const tel = form.whatsapp.value.replace(/\D/g, '');
      const campoNome = form.nome.closest('.campo');
      const campoTel = form.whatsapp.closest('.campo');
      campoNome.classList.toggle('is-erro', !nome);
      campoTel.classList.toggle('is-erro', tel.length < 10);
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

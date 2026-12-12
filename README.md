# ConverGente: landing page

Site estático (HTML + CSS + JS, sem dependências) de uma página só, montado a partir do "ConverGente: Briefing Completo para Estrategista Digital" (25/11/2026) e do ensaio fotográfico da Lizziê. O briefing fica em `../materiais-cliente/`. Os originais das fotos (IMG_0354 a IMG_0394, 4000x6000) ficaram em `Downloads/Lizzie`.

Para ver, abra `index.html` no navegador.

## Estrutura
Tudo fica em `index.html`, nesta ordem:

Cabeçalho → Capa → Selos → 01 As cenas → 02 O avesso da operação → 03 O que muda → 04 Método 360 → 05 Raio-X → 06 Serviços → 07 Sem surpresa (e depoimentos) → 08 Podcast → 09 Sobre → 10 Perguntas → 11 Diagnóstico (formulário) → Rodapé.

- **Uma ação só**: todos os botões levam a `#diagnostico`. O WhatsApp aparece como alternativa (no formulário, no rodapé e no botão flutuante).
- **Menu**: âncoras para O avesso, Método 360, Raio-X, Serviços e Sobre. O item da seção visível fica marcado. No celular, o menu abre em tela cheia.
- **O avesso da operação** (assinatura visual do site): o diagrama é desenhado pelo `main.js` (`LAYOUTS`).
  - **Antes**: as seis áreas ligadas ao dono, com avisos de "aguardando você".
  - **Depois**: as mesmas áreas em fluxo, com o dono acompanhando por indicadores.
  - Ao entrar na tela, o diagrama mostra o antes e vira sozinho para o depois uma vez. Os botões Antes/Depois controlam a troca.
  - Há duas versões: uma horizontal (desktop) e uma vertical (até 700 px).
  - O verde `#1F7A5A` aparece só no "depois", como manda o guia de marca.
- **Método 360**: as 7 etapas são abas acessíveis (setas do teclado funcionam). Os textos ficam em `ETAPAS`, no `main.js`. A troca é automática a cada 7 s enquanto a seção está visível e para no primeiro clique.
- **Raio-X**: 3 abas no formato da marca (a cena, onde escapava, o conserto). Os textos ficam em `CASOS`, no `main.js`. O primeiro caso vai no HTML, para quem está sem JS.
- **Formulário**: qualifica pelo ICP do briefing (quem aprova quase tudo, se usa ERP, o que mais trava). Os links "Quero..." de Serviços já escolhem o assunto no formulário.

## Visual
- **Conceito**: "o avesso da operação", ou seja, planta baixa, setas e fluxos.
  - Fundo quadriculado (`.grade`), moldura deslocada e cotas em volta da foto da capa.
  - Notas com marcador laranja, como numa planta comentada.
  - Grifo amarelo nos títulos, como marca-texto num documento revisado.
  - Nada de engrenagem, lâmpada, aperto de mão ou estética de coach, como pede o briefing.
- **Cores** (paleta oficial ConverGente):
  - Roxo `#3A245B` como base.
  - Off-white `#F4F1EC` e branco nos fundos.
  - Amarelo `#FCB322` no grifo e nos botões sobre roxo.
  - **Laranja `#E66937` e rosa `#E65E88` só em detalhes gráficos** (linhas, cotas, setas). Como cor de texto, os dois não passam no contraste mínimo. Onde precisa de laranja em texto pequeno, usamos `--laranja-texto` `#A6431A`.
  - Lilás `#9766BA` só nos detalhes da trilha do Método.
- **Botões**: roxo sobre fundo claro e amarelo sobre fundo roxo.
- **Fontes**:
  - Títulos: Space Grotesk.
  - Textos: Inter.
  - Rótulos técnicos: IBM Plex Mono.
  - Todas do Google Fonts, porque o briefing não define tipografia.
- **Logo**: provisório. É um símbolo de duas setas convergindo, desenhado em SVG no próprio HTML, e o favicon segue o mesmo desenho (`assets/img/favicon.svg`). Trocar pelo logo oficial quando chegar.
- **Texto**:
  - Segue o tom de voz do briefing: direto e acolhedor, com toque mineiro ("pra", "a gente", "tem coisa que se resolve num café").
  - **Sem travessão em nenhum texto visível**, regra da Lizziê.
  - Territórios: o site fala em "a gente/nós" (ConverGente), e a seção Sobre fala em "eu" (Lizziê).
- **Movimento**:
  - Entradas suaves com IntersectionObserver e contadores nos selos.
  - Quem pede menos movimento no sistema (`prefers-reduced-motion`) vê tudo parado e o diagrama já no "depois".

## Fotos
Convertidas para JPG de 1000x1500, em média 130 KB cada.

| Onde | Arquivo | Original |
|---|---|---|
| Capa | `assets/img/hero-azul-cadeira.jpg` | IMG_0360 |
| Compartilhamento (og:image) | `assets/img/azul-sorriso.jpg` | IMG_0361 |
| Método 360 | `assets/img/vinho-luminaria.jpg` | IMG_0381 |
| Raio-X | `assets/img/ampulheta-retrato.jpg` | IMG_0385 |
| Podcast | `assets/img/wassily-sorriso.jpg` | IMG_0392 |
| Sobre (principal) | `assets/img/cafe-sorriso.jpg` | IMG_0380 |
| Sobre (detalhe) | `assets/img/bussola.jpg` | IMG_0388 |

## Formulário de diagnóstico
- **Hoje**, com `LEAD_ENDPOINT` vazio no topo do `assets/js/main.js`, o formulário valida nome e WhatsApp e abre o WhatsApp comercial (31) 99445-8913 com todas as respostas já escritas. A pessoa só toca em enviar.
- **Depois**: o lead deve ir direto para o atendimento comercial e o CRM por um webhook. Para isso, preencha `LEAD_ENDPOINT` com a URL do webhook.
  - O site envia um JSON com `nome`, `empresa`, `whatsapp`, `assunto`, `aprova`, `erp`, `dor`, `origem`, `pagina` e `enviado_em`.
  - Se o webhook falhar, o site cai para o WhatsApp.
  - Confirmar com quem cuida das automações que o webhook responde na hora, sem fila.

## Pendências (validar com a Lizziê antes de publicar)
1. **Números**: "+100 mil visualizações por mês" (podcast), "desde 2011" e "12 meses" do Método 360. O selo "Números a confirmar" (`.pending`) sai depois da confirmação.
2. **Primeira conversa sem custo**: confirmar, porque o diagnóstico inicial de implantação é cobrado. Hoje está marcado "a confirmar" na seção 11.
3. **Raio-X**: detalhes e autorização dos casos. O caso da indústria (Omie em 3 tentativas) está parcial. Holding e locação de equipamentos médicos estão só com marcadores, e o selo "Casos 2 e 3 provisórios" fica até chegarem os textos.
4. **Depoimentos**: os dois blocos da seção 07 são marcadores ("conteúdo provisório"). Pedir à Lizziê quais depoimentos do Google e das redes podem entrar, com nome e cargo.
5. **Podcast**:
   - O botão "Assistir aos episódios" ainda aponta para `#podcast`. Colocar o link do canal no YouTube e os links das plataformas nos chips.
   - Se ela quiser, trocar a foto por um episódio incorporado.
6. **Frente Tecnologia**: confirmar com a Lizziê o texto da frente Omie e da pergunta do FAQ sobre Omie.
7. **Rodapé**: CNPJ e nova razão social (sem decisão desde fev/2025). Confirmar também se o domínio continua `cgente.com.br`.
8. **Logo oficial** e favicon.
9. **Política de privacidade**: o formulário coleta nome e WhatsApp. Pela LGPD, é preciso de um link para a política antes de publicar.
10. **Fotos em alta**: as fotos do site saíram dos JPGs enviados (4000x6000). Se o fotógrafo tiver uma versão tratada diferente, substituir.

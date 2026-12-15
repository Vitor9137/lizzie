# ConverGente: landing page

Site estático (HTML + CSS + JS, sem dependências) de uma página só, montado a partir do "ConverGente: Briefing Completo para Estrategista Digital" (25/11/2026) e do ensaio fotográfico da Lizziê. O briefing fica em `../materiais-cliente/`. Os originais das fotos (IMG_0354 a IMG_0394, 4000x6000) ficaram em `Downloads/Lizzie`.

Para ver, abra `index.html` no navegador.

## Estrutura
Tudo fica em `index.html`. A página tem quatro **palcos animados**: cada um toca sozinho quando aparece na tela, sem prender a rolagem e sem a pessoa precisar mexer em nada. Se ela sair e voltar, a animação recomeça. Entre eles e depois deles vêm seções comuns.

Ordem: Cabeçalho → Capa → **Manifesto** (palco) → As cenas → O avesso da operação → **Etapas da consultoria** (palco) → **O POP que se escreve** (palco) → **Três frentes** (palco) → Método 360 → Qual caminho é o seu → Raio-X → Depoimentos → Podcast → Sobre → Perguntas → Diagnóstico (formulário) → Rodapé.

- **Capa** (tela normal, sem prender a rolagem):
  - Texto à esquerda ("Se tudo passa por você, sua empresa não tem processo. **Tem você.**"), foto da Lizziê à direita com o selo "Parceira oficial Omie".
  - Atrás, traços laranja, rosa e amarelo começam embolados e, nos primeiros segundos, convergem em três fluxos que entram na foto. É o desenho do símbolo da marca. Os traços ficam mais fracos atrás do texto para não atrapalhar a leitura.
  - Uma legenda sobre a foto explica o que está acontecendo: cada cor é uma frente (laranja processos, rosa pessoas, amarelo tecnologia), e a frase muda com a animação ("Hoje, cada tarefa corre para um lado…", "Com método, cada coisa encontra seu caminho…", "Juntas, as três frentes viram uma operação que anda sem depender de você."). Tem barra de progresso e botão "Ver de novo". Os textos ficam em `FASES`, no `main.js`.
  - No celular (até 900 px), a legenda vem antes da foto e fica mais enxuta, e o cartão com nome e selo Omie sai de cima do rosto e vira uma faixa embaixo da foto.
- **Manifesto**: a frase em três tempos aparece bem clara (rascunho) e a tinta escreve cada parte sozinha, da esquerda para a direita. Depois entra a assinatura da Lizziê, com foto em retrato.
- **Etapas da consultoria**:
  - As 7 etapas são um carrossel. Quando a seção entra na tela, os cartões chegam da direita para a esquerda e, no mesmo movimento, o carrossel passeia sozinho até a última etapa e volta para a primeira (cerca de 4 s, uma vez só). Qualquer toque, arraste ou seta interrompe o passeio.
  - Depois, a pessoa navega pelas setas, arrastando com o mouse, deslizando o dedo ou pelas setas do teclado. Cada cartão encaixa no lugar. Em telas onde todos cabem, as setas somem.
  - O fluxograma de cada cartão vai da bagunça (etapa 1) à ordem (etapa 7).
- **O POP que se escreve**:
  - Um POP de exemplo ("Faturamento") se monta sozinho em cerca de 3 segundos: o fluxograma se desenha, os campos saem de "pendente" e ganham responsável, indicador e data de revisão.
  - Os quatro marcos à esquerda acendem em sequência e a linha de status muda.
  - No fim, a "via do dono · aprovar tudo" se destaca do papel pelo picote.
- **Três frentes**: as curvas de nível do fundo se mexem devagar o tempo todo. Processos, Pessoas e Tecnologia ficam sempre acesos.
- **O avesso da operação**: diagrama antes/depois desenhado pelo `main.js` (`LAYOUTS`).
  - **Antes**: as seis áreas ligadas ao dono, com avisos de "aguardando você".
  - **Depois**: as mesmas áreas em fluxo, com o dono acompanhando por indicadores.
  - Vira sozinho para o depois uma vez. Há versão horizontal (desktop) e vertical (até 700 px).
- **Método 360**: apresentado como o que ele é no site oficial: programa online em grupo, de 8 semanas, com Isabela Reis. O botão leva para https://metodo360.site/. A consultoria (as 7 etapas) é outra coisa, e o FAQ explica a diferença.
- **Qual caminho é o seu**: tabela com Consultoria, Treinamentos, Omie e Método 360 (formato, pra quem, próximo passo). Sem preços.
- **Raio-X**: 3 abas no formato da marca (a cena, onde escapava, o conserto). Os textos ficam em `CASOS`, no `main.js`.
- **Formulário**: qualifica pelo ICP do briefing (quem aprova quase tudo, se usa ERP, o que mais trava). Os links "Quero..." já escolhem o assunto.
- **Perguntas**: abre uma por vez, com a altura animada e o sinal de mais virando menos.
- **Uma ação principal**: os botões levam a `#diagnostico`. O WhatsApp aparece como alternativa (no formulário, no rodapé e no botão flutuante).

### Como os palcos funcionam (para quem for mexer)
- Cada palco é uma `section.stage` de altura normal. O manifesto é só CSS: a classe `is-in` dispara as transições.
- As etapas são um carrossel com rolagem nativa (`scroll-snap`); a abertura é CSS disparado pela classe `is-aberto`.
- POP e curvas usam um `relogio()` no `main.js` (`requestAnimationFrame`) que só anda com a seção visível e escreve variáveis CSS em `:root` (`--packet-*`). O tempo de cada um fica no `main.js` (`POP_MS`). Regra: cada animação se resolve em 1 a 3 s, no ritmo das entradas do resto do site..
- A rolagem cuida apenas do cabeçalho e do botão flutuante do WhatsApp.
- O "CONVERGENTE" gigante do rodapé é ajustado pelo `main.js` para ocupar exatamente a largura do conteúdo em qualquer tela.
- Os desenhos (traços da capa, placas das etapas, fluxograma do POP, curvas de nível) são `<canvas>` gerados com semente fixa, então saem iguais a cada visita.
- Texto do DOM só é reescrito quando a fase do POP muda, não a cada quadro.

## Visual
- **Conceito**: "da bagunça ao fluxo". Cada palco mostra a mesma ideia: o que está embolado na cabeça do dono vira processo.
  - Linhas de 1,5 px na cor da tinta, cantos retos, sem sombra.
  - Nada de engrenagem, lâmpada, aperto de mão ou estética de coach, como pede o briefing.
- **Cores** (paleta oficial ConverGente + território da Lizziê):
  - Tinta roxo-escuro `#2A1A43` e fundo noite `#1E1233` nos palcos escuros.
  - Off-white `#F4F1EC` e papel `#FFFDF8` nos fundos claros.
  - Amarelo `#FCB322` nos botões e na seção do Método 360.
  - **Laranja `#E66937` e rosa `#E65E88` só em marcas gráficas** (quadradinhos dos rótulos, traços, destaques grandes). Em texto pequeno, o laranja vira `#A6431A`.
  - Roxo `#36157E` e lilás `#9766BA` só na seção Sobre, que é o território pessoal da Lizziê.
  - Verde `#1F7A5A` só no "depois" do diagrama e no "conserto" do Raio-X.
- **Fontes** (Google Fonts):
  - Títulos e cartazes: Bricolage Grotesque, condensada.
  - Textos: Figtree.
  - Rótulos técnicos: Martian Mono, 10,5 px, caixa alta e espaçada.
  - Assinatura da Lizziê: Caveat.
- **Logo**: provisório. Três traços (laranja, rosa, amarelo) convergindo num ponto, em SVG no próprio HTML. O favicon (`assets/img/favicon.svg`) ainda é o anterior. Trocar os dois pelo logo oficial quando chegar.
- **Texto**:
  - Tom de voz do briefing: direto e acolhedor, com toque mineiro ("pra", "a gente", "tem coisa que se resolve num café").
  - **Sem travessão em nenhum texto visível**, regra da Lizziê.
  - Territórios: o site fala em "a gente/nós" (ConverGente), e a seção Sobre fala em "eu" (Lizziê).
- **Movimento reduzido**: quem pede menos movimento no sistema (`prefers-reduced-motion`) vê tudo parado e já visível: o manifesto escrito, o POP preenchido, as etapas em grade e as curvas paradas.

## Fotos
Convertidas para JPG de 1000x1500, cerca de 100 a 130 KB cada.

| Onde | Arquivo | Original |
|---|---|---|
| Capa, assinatura do manifesto e compartilhamento (og:image) | `assets/img/azul-sorriso.jpg` | IMG_0361 |
| Método 360 | `assets/img/notebook-sorriso.jpg` | IMG_0373 |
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
1. **Números**: "+100 mil visualizações por mês" (podcast) e "desde 2011". O selo "a confirmar" (`.pending`) sai depois da confirmação.
2. **Método 360**: o briefing descreve o Método 360 como implementação de 12 meses, mas o site oficial (metodo360.site) vende um programa em grupo de 8 semanas com Isabela Reis. O site novo segue o oficial. Confirmar com a Lizziê se é isso mesmo e se a Isabela aprova aparecer.
3. **Primeira conversa sem custo**: confirmar, porque o diagnóstico inicial de implantação é cobrado. Hoje está marcado "a confirmar" no Diagnóstico.
4. **Raio-X**: detalhes e autorização dos casos. O caso da indústria (Omie em 3 tentativas) está parcial. Holding e locação de equipamentos médicos estão só com marcadores, e o selo "Casos 2 e 3 provisórios" fica até chegarem os textos.
5. **Depoimentos**: os dois blocos são marcadores ("conteúdo provisório"). Pedir à Lizziê quais depoimentos do Google e das redes podem entrar, com nome e cargo.
6. **Podcast**: o botão "Assistir aos episódios" ainda aponta para `#podcast`. Colocar o link do canal no YouTube e os links das plataformas nos chips.
7. **Frente Tecnologia**: confirmar com a Lizziê o texto da frente Omie e da pergunta do FAQ sobre Omie.
8. **POP de exemplo**: "Faturamento", "Analista financeiro" e "Notas emitidas no mesmo dia" são ilustrativos. Se a Lizziê preferir um processo que ela usa de exemplo nas palestras, trocar em `index.html` e em `CAMPOS`/`STATUS` no `main.js`.
9. **Rodapé**: CNPJ e nova razão social (sem decisão desde fev/2025). Confirmar também se o domínio continua `cgente.com.br`.
10. **Logo oficial** e favicon.
11. **Política de privacidade**: o formulário coleta nome e WhatsApp. Pela LGPD, é preciso um link para a política antes de publicar.
12. **Fotos em alta**: as fotos do site saíram dos JPGs enviados (4000x6000). Se o fotógrafo tiver uma versão tratada diferente, substituir.

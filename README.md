# Portfólio NULLYSH (template JUNA)

Site de portfólio da Nullysh inspirado no template JUNA do Atlas 21
(https://atlas-21-rose.vercel.app/t/2065, autor @systra-tools no 21st.dev).
Estrutura e ritmo visual do template, conteúdo e identidade 100% Nullysh
(P&B + lima #A4FF38, blob de 3 nós). Nada de texto, depoimento, prêmio ou
preço inventado.

Stack: React + TypeScript + Vite. Textos todos em `src/content.ts`.
Fontes (escolhidas pelo Netty em 2026-12-26, opção A): Clash Display nos
títulos, Instrument Serif itálica nos acentos, Inter no corpo, JetBrains
Mono nos detalhes/celular, Nunito Sans só na logo e no NULLYSH da hero.

## Rodar
- `npm install` e `npm run dev` (desenvolvimento)
- `npm run build` (produção, saída em `dist/`)

## Partes
- Parte 1 (2026-12-26): hero com o avatar 3D da marca segurando celular
  (gerado da referência oficial do kit v3, fundo recortado, texto na tela
  do celular em HTML), parallax com o ponteiro, modo claro/escuro,
  responsivo. Prints em `reference/` (hero-v2-*). Blob v1 descartado a
  pedido do Netty.
  Aguardando aprovação/ajustes do Netty.
- Parte 2 (2026-12-26): projetos em destaque pronta. Seção grudada no
  scroll: celular com as 4 telas dá zoom, some, e os cards entram em
  sequência. Forum, Academy, Loja e TAINÁ com imagens reais e status
  honesto. Prints em `reference/parte2-*`. `?demo=0..1` trava o progresso
  pra conferência visual. Aguardando aprovação do Netty.
- Parte 3: mais trabalhos
- Parte 4 (2026-12-26): serviços pronta. Acordeão de 6 serviços com
  descrição, entregáveis em tags e CTA de orçamento, sem preço inventado.
  Prints `reference/parte4-*`. Aguardando aprovação do Netty.
- Parte 5: processo
- Parte 6: sobre
- Parte 7: contato

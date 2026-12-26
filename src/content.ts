// Todos os textos do site ficam neste arquivo, pra gente editar por partes.
export const content = {
  brand: "nullysh®",
  nav: [
    { label: "Projetos", href: "#projetos" },
    { label: "Serviços", href: "#servicos" },
    { label: "Sobre", href: "#sobre" },
    { label: "Contato", href: "#contato" },
  ],
  hero: {
    left: "Olá,",
    right: "NULLYSH",
    phoneLines: ["Criamos produtos,", "sites e agentes de IA"],
    bottomLeftTitle: "Produtos digitais, sites e IA para criadores e empresas",
    bottomLeftSub: "Academy · Forum · Loja · TAINÁ",
    cta: "Ver projetos",
  },
  // Esqueleto das próximas partes, na ordem do template JUNA.
  parts: [
    { id: "mais-trabalhos", part: "Parte 3", title: "Mais trabalhos", note: "Grade com os outros produtos e projetos da Nullysh." },
    { id: "servicos", part: "Parte 4", title: "Serviços", note: "O que a Nullysh faz por clientes, com preços quando você definir." },
    { id: "processo", part: "Parte 5", title: "Processo", note: "Linha do tempo de como um projeto anda, do briefing à entrega." },
    { id: "sobre", part: "Parte 6", title: "Sobre", note: "Quem é a Nullysh, o ecossistema e os números reais." },
    { id: "contato", part: "Parte 7", title: "Contato", note: "CTA final e canais. Sem depoimento ou prêmio inventado." },
  ],
};

export const featured = {
  eyebrow: "Projetos em destaque",
  title: "O ecossistema",
  titleAccent: "em construção",
  hint: "Continue rolando",
  projects: [
    {
      key: "forum",
      index: "01",
      title: "Nullysh Forum",
      tag: "Rede social + marketplace",
      description: "Comunidade, feed, tribos, direct e loja de cada criador numa plataforma só. O coração social do ecossistema.",
      status: "Em desenvolvimento",
    },
    {
      key: "academy",
      index: "02",
      title: "Nullysh Academy",
      tag: "Produtos e formação em IA",
      description: "Kits, prompts e formação prática para criadores venderem com IA. Produto real, vendido e entregue todo dia.",
      status: "No ar",
    },
    {
      key: "loja",
      index: "03",
      title: "Loja NULLYSH",
      tag: "E-commerce próprio",
      description: "Nossa loja em loja.nullysh.com, com identidade própria e checkout direto, sem depender de marketplace.",
      status: "No ar",
    },
    {
      key: "taina",
      index: "04",
      title: "TAINÁ",
      tag: "Agente pessoal local-first",
      description: "IA prática que roda no seu computador, para criar, vender e automatizar sem depender de big tech.",
      status: "Em construção",
    },
  ],
};

export const works = {
  eyebrow: "Mais trabalhos",
  title: "Produtos, marcas",
  titleAccent: "e ferramentas",
  items: [
    { key: "kit", title: "Kit de Prompts.1", tag: "Produto digital · Academy", note: "120 estilos visuais em PDF e planilha, à venda na Academy e na Loja." },
    { key: "sheets", title: "SHEETS v.1", tag: "Produto digital · Academy", note: "Fichas para criar personagem consistente com IA, do rosto à pose." },
    { key: "lilly", title: "LILLY DIRECTOR MCP", tag: "Ferramenta · MCP", note: "Produção audiovisual dirigida por agente, via protocolo MCP." },
    { key: "nullsync", title: "NULLSYNC", tag: "Identidade · Marca", note: "Brandbook completo da marca irmã: nós, preto e branco, lima de acento." },
    { key: "mockups", title: "Mockups.3D", tag: "Pack · Assets", note: "50 mockups 3D prontos para apresentar produto sem cara de template." },
    { key: "juriza", title: "JURIZA", tag: "SaaS · Landing pages", note: "Landing pages para advogados geradas com IA, dentro das regras da OAB." },
  ],
};

export const services = {
  eyebrow: "Serviços",
  title: "O que a gente",
  titleAccent: "constrói para você",
  cta: "Pedir orçamento",
  items: [
    {
      title: "Sites e landing pages",
      description: "Site institucional, portfólio ou página de vendas com design próprio, rápido e feito para converter. Nada de template com a sua logo colada.",
      deliverables: ["Design exclusivo", "Copy direta", "Responsivo", "SEO básico"],
    },
    {
      title: "Plataformas e apps",
      description: "Produto web completo, do cadastro ao pagamento: comunidade, marketplace, área de membros, painel do vendedor. É o que a gente constrói no Forum, todo dia.",
      deliverables: ["Web app completo", "Login e perfis", "Pagamentos", "Painel admin"],
    },
    {
      title: "Agentes e automação com IA",
      description: "Agente que atende, vende, organiza e executa tarefa repetitiva por você, conectado nas suas ferramentas. Local-first quando o dado é sensível.",
      deliverables: ["Atendimento", "Automação de tarefas", "Integrações MCP", "WhatsApp e direct"],
    },
    {
      title: "Identidade e branding",
      description: "Logo, sistema visual e brandbook que a sua marca consegue usar de verdade, do avatar ao banner, sem depender de designer para cada peça.",
      deliverables: ["Logo e símbolo", "Brandbook", "Kit social", "Mascote 3D"],
    },
    {
      title: "Vídeo e conteúdo com IA",
      description: "Criativo UGC, comercial curto e conteúdo para rede social com personagem consistente e direção de cinema, não slideshow genérico.",
      deliverables: ["UGC e criativos", "Comercial curto", "Personagem consistente", "Roteiro e direção"],
    },
    {
      title: "Loja e produtos digitais",
      description: "Sua loja própria com checkout direto e o produto digital pronto para vender: kit, pack, curso ou ferramenta, com página, entrega e suporte pensados.",
      deliverables: ["Loja própria", "Checkout", "Produto digital", "Página de vendas"],
    },
  ],
};

export const process = {
  eyebrow: "Processo",
  title: "Como um projeto",
  titleAccent: "anda com a gente",
  intro: "Sem reunião infinita e sem surpresa no fim. Você vê, aprova e só então a gente constrói, parte por parte.",
  steps: [
    {
      title: "Conversa e briefing",
      description: "Você conta o que precisa vender, mostrar ou automatizar. A gente devolve o caminho mais curto, com escopo fechado e sem enrolação.",
      meta: "Você fala, a gente traduz",
    },
    {
      title: "Direção visual primeiro",
      description: "Antes de construir qualquer coisa, você recebe a direção visual da peça principal. É o print que decide se o projeto tem a sua cara.",
      meta: "Print antes de código",
    },
    {
      title: "Sua aprovação",
      description: "Aprovou a direção, ela vira regra do projeto inteiro. Não aprovou, a gente ajusta aqui, onde mudar ainda é barato.",
      meta: "Nada avança sem seu ok",
    },
    {
      title: "Construção por partes",
      description: "O projeto anda em partes que você consegue ver funcionando, não numa entrega gigante no escuro. Cada parte pronta, você recebe o print.",
      meta: "Uma parte de cada vez",
    },
    {
      title: "Revisão e ajustes",
      description: "Você testa de verdade, no seu celular e no seu computador. O que incomodar, a gente corrige e mostra de novo, até ficar certo.",
      meta: "Testado onde você usa",
    },
    {
      title: "Entrega e suporte",
      description: "Entrega com tudo no seu nome: arquivos, acessos e um guia direto de como usar. E se travar depois, você sabe onde chamar.",
      meta: "Tudo seu, sem refém",
    },
  ],
};

export const about = {
  eyebrow: "Sobre",
  title: "Uma empresa de tecnologia",
  titleAccent: "feita por criadores",
  paragraphs: [
    "A NULLYSH nasceu de um incômodo simples: criador brasileiro depende de plataforma gringa para vender, postar e automatizar, e paga caro por isso. A gente constrói o outro caminho.",
    "Somos um ecossistema: a Academy forma e vende produto digital, o Forum reúne a comunidade, a Loja vende direto sem intermediário e a TAINÁ é o agente pessoal que roda no seu computador. Cada frente alimenta a outra.",
    "Tudo que a gente oferece para cliente, a gente usa primeiro nos nossos próprios produtos. Se não funciona para a gente, não vai para você.",
  ],
  ecosystem: ["Nullysh Academy", "Nullysh Forum", "Loja NULLYSH", "TAINÁ", "NULLSYNC"],
  stats: [
    { value: "4", label: "frentes no ecossistema" },
    { value: "100+", label: "produtos publicados" },
    { value: "120", label: "estilos no Kit de Prompts.1" },
    { value: "50", label: "mockups 3D no pack" },
  ],
};

export const contact = {
  eyebrow: "Contato",
  title: "Vamos construir",
  titleAccent: "o seu?",
  text: "Conta o que você quer vender, mostrar ou automatizar. A gente responde com o caminho mais curto, sem reunião infinita e sem proposta genérica.",
  primary: { label: "Chamar no Instagram", href: "https://instagram.com/nullyshacademy" },
  secondary: { label: "Ver a Loja NULLYSH", href: "https://loja.nullysh.com" },
  channels: [
    { label: "Instagram", value: "@nullyshacademy", href: "https://instagram.com/nullyshacademy" },
    { label: "Loja", value: "loja.nullysh.com", href: "https://loja.nullysh.com" },
    { label: "Academy", value: "Produtos e formação em IA", href: "https://instagram.com/nullyshacademy" },
  ],
  footerNote: "Feito no Brasil, para criadores que não querem depender de big tech.",
};

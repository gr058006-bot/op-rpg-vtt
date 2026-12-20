# OP RPG — Mesa Virtual (site externo) · v0.1

Site do sistema **OP RPG 2.1** (Brendo Neves) que o Yunno mandou, para jogar
online com a tripulação: mesa virtual em grade com tokens arrastáveis,
iniciativa, chat e rolagens em tempo real (inspirado estruturalmente no
Roll20), fichas em dossiê de painéis com coluna WANTED (inspirado
estruturalmente no C.R.I.S.) e estética One Piece — tema noturno
azul-marinho, cartaz WANTED, carimbo vermelho, corda e mar.

Stack: **Vite + React + TypeScript + Supabase** (login por e-mail/senha,
Postgres com RLS, realtime e presença), deploy alvo **Cloudflare Pages** —
a mesma arquitetura do site externo de Zelda.

## O que já funciona (v0.1)

- Login/cadastro por e-mail, perfil, criar mesa, entrar por **código de
  convite**, papéis Mestre/jogador/espectador, RLS (jogador só edita a
  própria ficha/token; notas do Mestre privadas; espectador não fala no chat).
- **Mesa virtual:** mapa em grade configurável (colunas/linhas) com 4
  cenários desenhados em CSS (convés de navio, ilha/praia, vila portuária,
  fortaleza/masmorra), tokens arrastáveis sincronizados em tempo real,
  clicar no token abre o cartão do participante (PV/PP, dano/cura,
  condições), iniciativa com rolar todos, turno destacado no token e na
  lista, condições com duração decrementando ao passar o turno, presença
  online, chat da mesa e rolagens visíveis para todos.
- **Ficha WANTED automatizada:** escolher a **espécie** traz benefício,
  dificuldade, traços culturais, PV base e deslocamento; escolher o
  **estilo de luta** traz as características até o nível atual desbloqueadas
  (futuras em "a desbloquear") e as salvaguardas marcadas. **PV máximo e
  atual automáticos** pela fórmula do livro (1º nível: dado de vida máximo
  + PV base da espécie + modificador de Constituição; níveis seguintes:
  dados de vida rolados e registrados + CON por nível, com a conta visível
  na ficha), **PP = 4 × nível**, subir de nível desbloqueia características
  e recalcula PV/PP pela diferença, mudar Constituição recalcula o PV.
  Atributos e perícias da ficha oficial com rolagem d20 + modificador +
  proficiência e vantagem/desvantagem, ataques com acerto + dano, técnicas
  com custo em PP descontando (com aviso se faltar), Haki, Akuma no Mi,
  equipamentos, condições, descanso curto/longo com Dados de Vida.
- **Dados** d4–d100, expressão livre (ex.: `2d6+3`), histórico da mesa.
- **Compêndio pesquisável** (busca sem acento, filtros por categoria):
  9 espécies e 17 estilos (12 + 5 exclusivos) completos com características
  por nível, mais profissões, Akuma no Mi, Haki, condições e equipamentos —
  resumos em paráfrase própria com a página de referência nos livros.
- **Modo local** sem conta (botão na tela inicial): tudo funciona e salva
  no navegador, para testar antes de publicar. Para jogar com a
  tripulação, é o login com Supabase.
- Responsivo no celular: navegação inferior, mapa tocável (arrastar token
  não briga com a rolagem da página), alvos de toque ≥ 44px.

## Passos do Yunno para publicar

1. **GitHub:** criar o repositório **privado** `op-rpg-vtt` (na sua conta,
   igual ao de Zelda) e selecionar o repositório no app do Muse no GitHub,
   para eu poder enviar o código. Depois eu faço o push desta pasta.
2. **Supabase:** criar um projeto novo chamado `op-rpg-vtt` (plano
   gratuito), abrir **SQL Editor**, colar o conteúdo de
   `supabase/schema.sql` e rodar inteiro (uma vez; rodar de novo não apaga
   dados). Em **Authentication → URL Configuration**, deixar a Site URL
   como o endereço final do site (passo 4) para os e-mails de confirmação
   e recuperação de senha apontarem para o lugar certo.
3. **Me passar** a **URL do projeto** e a **chave publishable**
   (Settings → API). Nunca passe a senha do banco nem a `service_role`.
   Com isso eu preencho as variáveis e testo o login de ponta a ponta.
4. **Cloudflare Pages:** conectar o repositório `op-rpg-vtt`, build
   `npm run build`, saída `dist`, e cadastrar as variáveis de ambiente
   `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (veja `.env.example`).
   O arquivo `public/_redirects` já cuida das rotas. No fim, você recebe
   o link `*.pages.dev` para mandar para a tripulação.
5. Cada jogador cria a conta no site, você cria a mesa e manda o **código
   de convite**; quem entra vira jogador (você pode promover/rebaixar
   papéis depois, direto no Supabase por enquanto).

Para rodar localmente: `npm install`, copie `.env.example` para
`.env.local` preenchendo as variáveis (ou deixe sem, para o modo local) e
`npm run dev`.

## Limites do plano gratuito (Supabase)

- O projeto gratuito **pausa após ~1 semana sem uso** (é só reativar no
  painel, os dados ficam) e **não tem backup automático**.
- Limites de banco, banda e conexões realtime são folgados para uma mesa
  de RPG, mas não para uso público em massa.
- Se a mesa virar rotina, o Supabase Pro (~US$ 25/mês) remove a pausa e
  adiciona backups. Cloudflare Pages gratuito atende o site sem custo.

## Fica para a v0.2

- Compêndio completo no padrão do espaço interno (1.054 cartões):
  profissões com características por nível, antecedentes, treinamentos,
  equipamentos item a item, Akuma no Mi e Haki talento a talento.
- Habilidades Básicas escolhidas por seleção (hoje é campo de texto) e
  automação de usos por descanso por característica.
- Upload de imagem do personagem e de mapa próprio; retrato no token.
- Gerenciar papéis da mesa pela interface (hoje é pelo Supabase) e
  multiestilo (dois estilos com níveis separados).
- Importar a ficha da Kenya e as mesas do espaço interno do Muse.

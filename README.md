# NERV — Comunidade Evangelion

Arquivo de fã sobre Neon Genesis Evangelion: linha do tempo, os 26 episódios
comentados, análises, galeria de wallpapers e edits da comunidade.

**React 19 · Vite 7 · Firebase 12 · CSS puro com design tokens**

---

## Como rodar

```bash
npm install          # instala as dependências
cp .env.example .env # preencha com os dados do seu projeto Firebase
npm run dev          # servidor de desenvolvimento em http://localhost:3000
```

| Comando           | O que faz                                    |
| ----------------- | -------------------------------------------- |
| `npm run dev`     | Servidor de desenvolvimento com hot reload   |
| `npm run build`   | Build de produção em `dist/`                 |
| `npm run preview` | Serve o `dist/` para conferir antes do deploy |
| `npm run lint`    | ESLint (falha com qualquer aviso)            |

---

## ⚠️ Antes de colocar no ar — leia isto

O site **não está seguro** enquanto os passos abaixo não forem feitos. Nenhum
deles é opcional.

### 1. Publicar as regras do banco

As regras estão escritas em `firestore.rules` e `storage.rules`, mas ficam
inertes até serem publicadas:

```bash
npm i -g firebase-tools
firebase login
firebase deploy --only firestore:rules,firestore:indexes,storage
```

Sem isso, o banco fica no modo que estiver configurado no console — o que
normalmente significa **aberto para qualquer pessoa ler e escrever**.

### 2. Restringir os domínios autorizados

Console Firebase → **Authentication → Settings → Authorized domains**.
Deixe apenas `localhost` e o seu domínio real. Qualquer domínio listado aqui
consegue autenticar contra o seu projeto.

### 3. Restringir a chave de API por site

Google Cloud Console → **APIs e Serviços → Credenciais** → sua chave de
navegador → **Restrições de aplicativo → Sites** → adicione seus domínios.

> **Sobre a apiKey estar visível no código:** ela é pública por definição em
> qualquer app web — vai no bundle que o navegador baixa e não há como
> escondê-la. Ela identifica o projeto, não autoriza nada. Quem protege os
> dados são as regras do passo 1.

### 4. Ligar o App Check

Console Firebase → **App Check** → reCAPTCHA v3. É o que impede alguém de
chamar sua API fora do site — inclusive o spam no formulário de contato, que
o freio no cliente não segura de verdade.

### 5. Criar o primeiro admin

O papel de admin vive na coleção `roles`, que o cliente só consegue ler.
Crie manualmente pelo console do Firestore:

```
Coleção: roles
ID do documento: <o uid do seu usuário>
Campo: admin (boolean) = true
```

---

## Deploy na Vercel

O `vercel.json` já está configurado (SPA rewrites, cache e cabeçalhos de
segurança). O que falta é feito pelo painel:

### As variáveis de ambiente

O Vite **embute** as variáveis `VITE_*` no bundle durante o build — elas não
são lidas em tempo de execução. Consequência prática: definir uma variável
depois **não altera um build já publicado**; é preciso um novo deploy.

Settings → **Environment Variables** → adicione as seis chaves marcando
*Production*, *Preview* e *Development*:

```
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
```

Cole os valores do seu `.env` local, **sem aspas**. Depois: Deployments →
Redeploy, **desmarcando "Use existing Build Cache"**.

### O domínio autorizado

Console Firebase → Authentication → Settings → **Authorized domains** →
adicione `seu-projeto.vercel.app`. Sem isso o login falha com
`auth/unauthorized-domain` — mesmo com as variáveis corretas.

### Se der errado

Falhas de inicialização agora aparecem **na tela**, com o motivo e o que
fazer, em vez de deixar a página presa no "INICIALIZANDO MAGI" com o erro
escondido no console.

---

## 🔴 O problema mais urgente: 400 MB de mídia no repositório

```
public/videos/       ~335 MB   (7 arquivos MP4)
public/wallpapers/    ~65 MB   (49 JPGs em tamanho original)
public/icon/logo.png  ~1,4 MB
```

Isso está **comitado no git**, então cada `git clone` baixa 400 MB, e cada
deploy publica os 400 MB. Praticamente qualquer hospedagem gratuita estoura
a cota de banda com poucas visitas.

O código já foi ajustado para não piorar a situação: o fundo em vídeo de
73 MB foi substituído por um SVG de ~2 KB (`NervBackdrop`), os vídeos usam
`preload="none"` e as imagens carregam sob demanda. Mas os arquivos continuam
lá e continuam sendo publicados.

**O que fazer:**

**Vídeos → mover para fora.** YouTube (não listado) ou Cloudflare Stream. O
player passa a ser um `<iframe>` e o repositório perde 335 MB.

**Wallpapers → converter e gerar miniaturas.** Com
[ImageMagick](https://imagemagick.org) instalado:

```bash
# miniaturas em WebP (~40 KB cada) para a grade da galeria
mkdir -p public/wallpapers/thumb
magick mogrify -path public/wallpapers/thumb -resize 640x -quality 78 \
  -format webp public/wallpapers/*.jpg

# versão cheia em WebP (~70% menor que o JPG original)
magick mogrify -path public/wallpapers -quality 82 \
  -format webp public/wallpapers/*.jpg
```

Depois, em `src/pages/Wallpapers.jsx`, aponte a grade para `thumb/` e o
visualizador ampliado para a versão cheia. Isso derruba o peso da galeria de
~65 MB para menos de 2 MB no carregamento inicial.

**Depois de mover:** o git guarda o histórico, então apagar os arquivos não
encolhe o `.git`. Para limpar de verdade é preciso reescrever o histórico com
[git-filter-repo](https://github.com/newren/git-filter-repo) — operação
destrutiva, faça um backup antes.

---

## Estrutura

```
├── firestore.rules          ← a segurança real do projeto
├── storage.rules
├── firebase.json            ← hosting, cache e cabeçalhos de segurança (CSP)
├── index.html               ← entrada do Vite (era public/index.html no CRA)
│
├── public/
│   ├── favicon.svg          ← marca NERV vetorial
│   ├── og-cover.svg         ← imagem de compartilhamento
│   ├── videos/  wallpapers/ ← ver a seção acima
│
└── src/
    ├── styles/
    │   ├── tokens.css       ← ÚNICA fonte de cor, tipo, espaço e movimento
    │   ├── base.css         ← reset, tipografia, acessibilidade
    │   ├── components.css   ← painel, botão, campo, badge, medidor…
    │   └── *.css            ← um arquivo por página
    │
    ├── components/
    │   ├── brand/           ← NervLogo, NervBackdrop (SVG do fundo)
    │   ├── layout/          ← Layout (header, drawer, rodapé)
    │   ├── media/           ← SmartImage, VideoBackground
    │   ├── feedback/        ← ErrorBoundary, BootScreen
    │   └── routing/         ← ProtectedRoute, ScrollToTop
    │
    ├── contexts/AuthContext.jsx    ← sessão (fonte de verdade do login)
    ├── services/                   ← firebase.js, firestoreService.js
    ├── lib/validation.js           ← espelha os limites das regras
    ├── data/                       ← story.js, characters.js
    └── pages/                      ← uma por rota, todas via React.lazy
```

### Regras do design system

Existe **um** bloco `:root`, em `tokens.css`. Nenhum outro arquivo declara
variáveis globais. Antes havia dois arquivos concorrentes (`variables.css`
com paleta azul e `main.css` com paleta roxa) declarando os mesmos nomes com
valores diferentes — o resultado dependia da ordem de import de cada página,
e várias variáveis referenciadas (`--eva-border`, `--eva-cyan`) não existiam
em lugar nenhum, então bordas e cores simplesmente não apareciam.

Ao mexer no visual, mexa em `tokens.css`. Evite valor cru no CSS de página e
evite `style={{}}` no JSX.

---

## O que mudou nesta reforma

### Segurança

- **A proteção de rota era falsa.** O `ProtectedRoute` lia
  `localStorage.getItem('user')`. Digitar `localStorage.setItem('user','{}')`
  no console dava acesso ao site inteiro. Agora a verdade é o
  `onAuthStateChanged` do Firebase, que valida o token contra o servidor.
- **`firestore.rules` e `storage.rules` criados do zero** — não existiam.
- **`isAdmin` saiu do documento do usuário.** Estava num campo que o próprio
  usuário podia editar; bastava trocar para `true`. Agora vive em `roles/`,
  somente-leitura para o cliente.
- **`contactMessages` era legível por qualquer um.** Agora o cliente só
  escreve, com validação de formato e tamanho no servidor.
- Credenciais movidas para `.env`, e o `.gitignore` — que **não ignorava
  `.env`** — foi corrigido.
- CSP e cabeçalhos de segurança configurados em `firebase.json`.
- Validação e limpeza de entrada em `lib/validation.js` (inclui remoção de
  caracteres bidirecionais, usados para disfarçar texto).

### Bugs corrigidos

- `firestoreService.js` recebia um parâmetro chamado `limit`, que sombreava
  a função `limit` do Firestore. **Nenhuma consulta com limite funcionava** —
  todas lançavam `limit is not a function`. Afetava 5 funções.
- `Sidebar.jsx` usava `activeTheories`, `activeTheory` e `setActiveTheory`,
  que nunca foram declarados. O componente quebrava se renderizado (só não
  quebrava porque nada o importava). Removido.
- Contadores de curtida usavam ler-e-depois-escrever: duas pessoas curtindo
  ao mesmo tempo perdiam contagem permanentemente. Agora usam `increment()`
  atômico, num batch junto com a subcoleção `likes/{uid}`.
- `Edits.jsx` apontava os posters para `/videos-thumbnails/` (com hífen), mas
  a pasta é `/video-thumbnails/`. **Nenhum poster carregava.**
- `Wallpapers.jsx` chamava `Math.random()` no corpo do componente: os números
  de download e curtida mudavam a cada renderização. Removidos — eram
  inventados de qualquer forma.
- Metade do `characters-slider.css` estilizava classes que o JSX nunca gerou
  (`.slide-number`, `.navigation-arrows`, `.sync-button`) enquanto as classes
  reais não tinham estilo. Componente e CSS foram reescritos juntos.
- Não havia rota 404: URL errada renderizava tela em branco.
- O slider capturava as setas do teclado do site inteiro, mesmo com o foco
  num campo de texto.

### Performance

| Antes                                     | Depois                                      |
| ----------------------------------------- | ------------------------------------------- |
| Bundle único                              | 11 chunks, um por rota (`React.lazy`)       |
| Fundo em vídeo de 73 MB em toda página    | SVG de ~2 KB (`NervBackdrop`)               |
| 49 JPGs (~65 MB) carregados de uma vez     | 12 por vez, `loading="lazy"`, sem CLS       |
| 5 leituras da coleção inteira por visita   | `getCountFromServer` — 1 leitura por métrica |
| 39 KB de dados dentro de `Story.jsx`       | `data/story.js`, em chunk próprio           |
| ~1500 pacotes (CRA)                        | 242 pacotes                                 |
| Build lento do `react-scripts`             | ~7 s                                        |

Removidas as dependências `axios`, `formik`, `yup`, `web-vitals` (instaladas
e nunca usadas) e `swiper` (substituído por um player nativo).

### Acessibilidade

Foco visível por teclado (`:focus-visible`), link "pular para o conteúdo",
`aria-live` nas mensagens de erro e status, `aria-pressed`/`aria-expanded`
nos controles, contraste conferido, suporte a `prefers-reduced-motion`, e
erros comunicados por ícone + texto — nunca só por cor.

---

## Ideias para as próximas rodadas

**Curto prazo — completar o que já está pela metade**

1. **Comentários nos posts.** O `commentsCount` já existe e é atualizado, as
   regras da subcoleção `comments` já estão escritas e
   `theoryService.comentar()` já funciona. Falta só a interface.
2. **Página do post individual** (`/community/:id`), com o texto completo. Hoje
   o card só mostra o resumo e não há para onde clicar.
3. **Editar e excluir o próprio post.** As regras já permitem; falta o botão.
4. **Upload de avatar.** `storage.rules` já libera `avatars/{uid}/`.

**Médio prazo — dar vida ao site**

5. **Busca de verdade.** A busca atual filtra só o que já foi carregado,
   porque o Firestore não faz busca textual. [Typesense
   Cloud](https://typesense.org) tem plano gratuito e resolve.
6. **Notificações** quando alguém curte ou comenta seu post. A coleção
   `notifications` e as regras já existem.
7. **Modo espectador.** Hoje tudo exige login — inclusive só olhar wallpaper.
   Abrir a leitura ao público aumenta muito o alcance.
8. **Quiz "qual piloto você é"**, com resultado compartilhável. É o tipo de
   conteúdo que circula em comunidade de anime.
9. **Página de Anjos**, no mesmo formato das fichas de personagem — os dados
   estruturados já estão modelados em `data/characters.js`.

**Longo prazo**

10. **Contadores exatos via Cloud Function.** As somas da Home são estimadas
    sobre os 100 posts mais recentes (está rotulado na interface). Um
    documento `stats/global` atualizado por trigger resolve de vez.
11. **PWA com service worker** — funcionar offline e ser instalável. O
    `manifest.webmanifest` já está pronto.
12. **Internacionalização** (pt-BR / en / ja). Combina demais com o tema.
13. **Temas alternativos** — EVA-01 roxo, Rei azul. A troca é só de um bloco
    de valores em `tokens.css`, a arquitetura já suporta.

---

## Notas

- **Nada foi comitado.** Todas as alterações estão apenas no diretório de
  trabalho, para você revisar e comitar como preferir.
- `npm run lint` e `npm run build` passam limpos.
- O `package-lock.json` foi apagado e regerado, porque as dependências
  mudaram bastante.

---

Projeto de fã, sem fins lucrativos. *Neon Genesis Evangelion* é propriedade
da Khara e da GAINAX. Todo o material referenciado pertence aos seus
respectivos detentores.

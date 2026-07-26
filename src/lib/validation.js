/**
 * Validação de entrada.
 *
 * Estes limites são um ESPELHO dos que estão em `firestore.rules`. A
 * validação daqui existe para dar erro imediato e legível ao usuário —
 * ela não é a defesa. A defesa são as regras do servidor, porque este
 * código roda no navegador da pessoa e pode ser burlado à vontade.
 *
 * Ao mudar um limite aqui, mude também em firestore.rules.
 */

export const LIMITES = {
  username: { min: 3, max: 32 },
  senha: { min: 8, max: 128 },
  bio: { max: 500 },
  local: { max: 80 },
  tituloPost: { min: 5, max: 140 },
  conteudoPost: { min: 100, max: 5000 },
  comentario: { min: 2, max: 1500 },
  contatoNome: { min: 2, max: 80 },
  contatoAssunto: { min: 3, max: 140 },
  contatoMensagem: { min: 10, max: 2000 },
};

// Caracteres de controle C0 e C1, preservando \t (09), \n (0A) e \r (0D).
// eslint-disable-next-line no-control-regex
const RE_CONTROLE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g;

// Invisíveis usados para disfarçar texto: largura zero, marcas
// bidirecionais e BOM. Um nome contendo U+202E consegue inverter a
// exibição do restante da linha na tela de quem estiver lendo.
const RE_INVISIVEL = /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]/g;

/**
 * Normaliza texto vindo de formulário: remove invisíveis, colapsa quebras
 * de linha repetidas e apara as pontas — sem destruir a formatação
 * legítima que o usuário escreveu.
 */
export function limparTexto(valor) {
  if (typeof valor !== 'string') return '';
  return valor
    .replace(RE_CONTROLE, '')
    .replace(RE_INVISIVEL, '')
    .replace(/\r\n/g, '\n')
    .replace(/\n{4,}/g, '\n\n\n')
    .trim();
}

/**
 * Escapa uma string para uso seguro dentro de HTML.
 *
 * Hoje o projeto renderiza tudo por JSX, que já escapa sozinho. Isto está
 * aqui para o dia em que alguém precisar de `dangerouslySetInnerHTML`:
 * passe o conteúdo por aqui antes. Sem isso, um post contendo
 * `<img src=x onerror=...>` executa script na sessão de quem ler.
 */
export function escaparHtml(valor) {
  return String(valor)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const RE_EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/;

export function validarEmail(valor) {
  const email = String(valor ?? '').trim();
  if (!email) return 'Informe o e-mail.';
  if (email.length > 254) return 'E-mail longo demais.';
  if (!RE_EMAIL.test(email)) return 'Formato de e-mail inválido.';
  return null;
}

export function validarSenha(valor) {
  const senha = String(valor ?? '');
  const { min, max } = LIMITES.senha;

  if (!senha) return 'Informe a senha.';
  if (senha.length < min) return `A senha precisa ter pelo menos ${min} caracteres.`;
  if (senha.length > max) return `A senha pode ter no máximo ${max} caracteres.`;

  // O mínimo do Firebase é 6. Exigimos 8 + variedade porque a maior parte
  // das contas invadidas cai por senha curta reaproveitada, não por falha
  // do provedor de autenticação.
  if (!/[a-zA-Z]/.test(senha) || !/[0-9]/.test(senha)) {
    return 'A senha precisa misturar letras e números.';
  }

  const fracas = ['12345678', 'password', 'senha123', 'evangelion', 'shinji123', 'qwertyui'];
  if (fracas.includes(senha.toLowerCase())) {
    return 'Essa senha é comum demais. Escolha outra.';
  }

  return null;
}

/** Força da senha de 0 a 4, para o medidor visual do cadastro. */
export function forcaSenha(valor) {
  const senha = String(valor ?? '');
  if (!senha) return 0;

  let pontos = 0;
  if (senha.length >= 8) pontos += 1;
  if (senha.length >= 12) pontos += 1;
  if (/[a-z]/.test(senha) && /[A-Z]/.test(senha)) pontos += 1;
  if (/[0-9]/.test(senha)) pontos += 1;
  if (/[^a-zA-Z0-9]/.test(senha)) pontos += 1;

  return Math.min(4, pontos);
}

export function validarUsername(valor) {
  const nome = limparTexto(valor);
  const { min, max } = LIMITES.username;

  if (!nome) return 'Informe seu nome de piloto.';
  if (nome.length < min) return `Use pelo menos ${min} caracteres.`;
  if (nome.length > max) return `Use no máximo ${max} caracteres.`;
  if (!/^[\p{L}\p{N} ._-]+$/u.test(nome)) {
    return 'Use apenas letras, números, espaço, ponto, hífen ou underscore.';
  }
  return null;
}

/** Validador genérico de campo de texto, usado pelos formulários. */
export function validarTexto(valor, { min = 0, max = Infinity, campo = 'Campo' } = {}) {
  const texto = limparTexto(valor);
  if (min > 0 && !texto) return `${campo} é obrigatório.`;
  if (texto.length < min) return `${campo} precisa de pelo menos ${min} caracteres.`;
  if (texto.length > max) return `${campo} pode ter no máximo ${max} caracteres.`;
  return null;
}

/**
 * Roda um conjunto de validações e devolve `{ campo: mensagem }` apenas
 * com os que falharam. Objeto vazio = formulário válido.
 */
export function validarFormulario(regras) {
  const erros = {};
  for (const [campo, resultado] of Object.entries(regras)) {
    if (resultado) erros[campo] = resultado;
  }
  return erros;
}

/**
 * Freio de mão contra envios repetidos no cliente (duplo clique, script
 * bobo, usuário impaciente). Guarda o instante do último envio por chave.
 *
 * Isto NÃO é rate limiting de verdade — para isso é preciso App Check ou
 * uma Cloud Function. Serve para reduzir ruído e escritas acidentais.
 */
const ultimoEnvio = new Map();

export function podeEnviar(chave, intervaloMs = 5000) {
  const agora = Date.now();
  const anterior = ultimoEnvio.get(chave) ?? 0;

  if (agora - anterior < intervaloMs) {
    const faltam = Math.ceil((intervaloMs - (agora - anterior)) / 1000);
    return { ok: false, faltam, erro: `Aguarde ${faltam}s antes de enviar de novo.` };
  }

  ultimoEnvio.set(chave, agora);
  return { ok: true, faltam: 0, erro: null };
}

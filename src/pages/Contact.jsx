import { useState } from 'react';
import {
  FaPaperPlane,
  FaLocationDot,
  FaEnvelope,
  FaClock,
  FaCircleCheck,
  FaTriangleExclamation,
} from 'react-icons/fa6';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../contexts/AuthContext';
import {
  validarEmail,
  validarTexto,
  limparTexto,
  LIMITES,
  podeEnviar,
} from '../lib/validation';
import '../styles/contact.css';

const CATEGORIAS = [
  { valor: 'general', rotulo: 'Assunto geral' },
  { valor: 'bug', rotulo: 'Reportar um problema' },
  { valor: 'suggestion', rotulo: 'Sugestão' },
  { valor: 'collaboration', rotulo: 'Colaboração' },
  { valor: 'other', rotulo: 'Outro' },
];

const FAQ = [
  {
    pergunta: 'Posso contribuir com conteúdo?',
    resposta: 'Sim. Wallpapers, análises e edits da comunidade são bem-vindos — use o formulário.',
  },
  {
    pergunta: 'Como reportar um erro no site?',
    resposta:
      'Escolha a categoria "Reportar um problema" e descreva o que aconteceu, em qual página e em qual navegador.',
  },
  {
    pergunta: 'O site tem fins comerciais?',
    resposta:
      'Não. É um projeto de fã, sem monetização. Evangelion pertence à Khara e à GAINAX.',
  },
];

export default function Contact() {
  const { user, profile } = useAuth();

  const [form, setForm] = useState({
    nome: profile?.username ?? user?.displayName ?? '',
    email: user?.email ?? '',
    assunto: '',
    mensagem: '',
    categoria: 'general',
  });
  const [erros, setErros] = useState({});
  const [status, setStatus] = useState({ tipo: null, texto: '' });
  const [enviando, setEnviando] = useState(false);

  function aoDigitar(evento) {
    const { name, value } = evento.target;
    setForm((atual) => ({ ...atual, [name]: value }));
    if (erros[name]) setErros((atual) => ({ ...atual, [name]: null }));
  }

  async function enviar(evento) {
    evento.preventDefault();
    setStatus({ tipo: null, texto: '' });

    const validacao = {};
    const eNome = validarTexto(form.nome, { ...LIMITES.contatoNome, campo: 'O nome' });
    const eEmail = validarEmail(form.email);
    const eAssunto = validarTexto(form.assunto, { ...LIMITES.contatoAssunto, campo: 'O assunto' });
    const eMensagem = validarTexto(form.mensagem, {
      ...LIMITES.contatoMensagem,
      campo: 'A mensagem',
    });

    if (eNome) validacao.nome = eNome;
    if (eEmail) validacao.email = eEmail;
    if (eAssunto) validacao.assunto = eAssunto;
    if (eMensagem) validacao.mensagem = eMensagem;

    if (Object.keys(validacao).length > 0) {
      setErros(validacao);
      return;
    }

    // 30 s entre envios. Não impede um script determinado — para isso é
    // preciso App Check —, mas corta o abuso trivial e o duplo clique.
    const limite = podeEnviar('contato', 30_000);
    if (!limite.ok) {
      setStatus({ tipo: 'erro', texto: limite.erro });
      return;
    }

    setEnviando(true);
    try {
      // A forma do documento precisa bater EXATAMENTE com o que
      // firestore.rules aceita — campo a mais faz a escrita ser rejeitada.
      await addDoc(collection(db, 'contactMessages'), {
        name: limparTexto(form.nome),
        email: form.email.trim(),
        subject: limparTexto(form.assunto),
        message: limparTexto(form.mensagem),
        category: form.categoria,
        read: false,
        createdAt: serverTimestamp(),
      });

      setStatus({ tipo: 'ok', texto: 'Mensagem recebida. Retorno assim que possível.' });
      setForm((atual) => ({ ...atual, assunto: '', mensagem: '', categoria: 'general' }));
    } catch (error) {
      console.error('[contato] falha ao enviar:', error);
      setStatus({
        tipo: 'erro',
        texto: 'Não foi possível enviar. Verifique a conexão e tente de novo.',
      });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="contato">
      <header className="page-head">
        <p className="term-label term-label--accent">Canal direto</p>
        <h1 className="page-head__title">
          Con<em>tato</em>
        </h1>
        <p className="page-head__sub">
          Dúvida, sugestão ou erro encontrado — escreva. As mensagens vão
          direto para a caixa de entrada do administrador.
        </p>
      </header>

      <div className="contato__layout">
        {/* ------------------------------------------ Formulário */}
        <section className="panel panel--lg contato__form-box" aria-labelledby="titulo-form">
          <h2 id="titulo-form" className="contato__subtitulo">
            Enviar mensagem
          </h2>

          <div aria-live="polite">
            {status.tipo === 'ok' && (
              <p className="alert alert--success">
                <FaCircleCheck aria-hidden="true" />
                <span>{status.texto}</span>
              </p>
            )}
            {status.tipo === 'erro' && (
              <p className="alert alert--error">
                <FaTriangleExclamation aria-hidden="true" />
                <span>{status.texto}</span>
              </p>
            )}
          </div>

          <form className="contato__form" onSubmit={enviar} noValidate>
            <div className="contato__linha">
              <div className="field">
                <label className="field__label" htmlFor="nome">
                  Seu nome
                </label>
                <input
                  id="nome"
                  name="nome"
                  type="text"
                  className="input"
                  value={form.nome}
                  onChange={aoDigitar}
                  placeholder="Shinji Ikari"
                  autoComplete="name"
                  maxLength={LIMITES.contatoNome.max}
                  aria-invalid={Boolean(erros.nome)}
                  disabled={enviando}
                />
                {erros.nome && <span className="field__hint field__hint--erro">{erros.nome}</span>}
              </div>

              <div className="field">
                <label className="field__label" htmlFor="email-contato">
                  Seu e-mail
                </label>
                <input
                  id="email-contato"
                  name="email"
                  type="email"
                  className="input"
                  value={form.email}
                  onChange={aoDigitar}
                  placeholder="piloto@nerv.jp"
                  autoComplete="email"
                  aria-invalid={Boolean(erros.email)}
                  disabled={enviando}
                />
                {erros.email && (
                  <span className="field__hint field__hint--erro">{erros.email}</span>
                )}
              </div>
            </div>

            <div className="field">
              <label className="field__label" htmlFor="categoria">
                Categoria
              </label>
              <select
                id="categoria"
                name="categoria"
                className="input"
                value={form.categoria}
                onChange={aoDigitar}
                disabled={enviando}
              >
                {CATEGORIAS.map(({ valor, rotulo }) => (
                  <option key={valor} value={valor}>
                    {rotulo}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label className="field__label" htmlFor="assunto">
                Assunto
              </label>
              <input
                id="assunto"
                name="assunto"
                type="text"
                className="input"
                value={form.assunto}
                onChange={aoDigitar}
                placeholder="Sugestão de novos wallpapers"
                maxLength={LIMITES.contatoAssunto.max}
                aria-invalid={Boolean(erros.assunto)}
                disabled={enviando}
              />
              {erros.assunto && (
                <span className="field__hint field__hint--erro">{erros.assunto}</span>
              )}
            </div>

            <div className="field">
              <label className="field__label" htmlFor="mensagem">
                Mensagem
              </label>
              <textarea
                id="mensagem"
                name="mensagem"
                className="input"
                rows={7}
                value={form.mensagem}
                onChange={aoDigitar}
                placeholder="Escreva aqui…"
                maxLength={LIMITES.contatoMensagem.max}
                aria-invalid={Boolean(erros.mensagem)}
                disabled={enviando}
              />
              <span className="field__counter">
                {form.mensagem.length} / {LIMITES.contatoMensagem.max}
              </span>
              {erros.mensagem && (
                <span className="field__hint field__hint--erro">{erros.mensagem}</span>
              )}
            </div>

            <button type="submit" className="btn btn--primary btn--lg" disabled={enviando}>
              <FaPaperPlane aria-hidden="true" />
              {enviando ? 'Enviando…' : 'Enviar mensagem'}
            </button>
          </form>
        </section>

        {/* ------------------------------------------ Informações */}
        <aside className="contato__lado">
          <section className="panel hud-frame" aria-labelledby="titulo-hq">
            <h2 id="titulo-hq" className="contato__subtitulo">
              Quartel-general
            </h2>

            <ul className="contato__infos" role="list">
              <li>
                <FaLocationDot aria-hidden="true" />
                <div>
                  <span className="term-label">Localização</span>
                  <p>Tokyo-3, Geofront</p>
                </div>
              </li>
              <li>
                <FaEnvelope aria-hidden="true" />
                <div>
                  <span className="term-label">Canal</span>
                  <p>Formulário ao lado</p>
                </div>
              </li>
              <li>
                <FaClock aria-hidden="true" />
                <div>
                  <span className="term-label">Resposta</span>
                  <p>Normalmente em alguns dias</p>
                </div>
              </li>
            </ul>
          </section>

          <section className="panel" aria-labelledby="titulo-faq">
            <h2 id="titulo-faq" className="contato__subtitulo">
              Perguntas frequentes
            </h2>

            {/* <details> nativo: acordeão acessível sem uma linha de JS. */}
            <div className="faq">
              {FAQ.map(({ pergunta, resposta }) => (
                <details key={pergunta} className="faq__item">
                  <summary>{pergunta}</summary>
                  <p>{resposta}</p>
                </details>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

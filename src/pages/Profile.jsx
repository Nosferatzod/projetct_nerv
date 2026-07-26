import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaPenToSquare,
  FaRightFromBracket,
  FaCircleCheck,
  FaTriangleExclamation,
  FaHeart,
  FaComment,
} from 'react-icons/fa6';
import { useAuth } from '../contexts/AuthContext';
import { userService, theoryService } from '../services/firestoreService';
import { validarTexto, validarUsername, LIMITES } from '../lib/validation';
import '../styles/profile.css';

const UNIDADES = ['Shinji', 'Rei', 'Asuka', 'Misato', 'Kaworu', 'Gendo', 'Mari'];

/** Monta o estado inicial do formulário a partir do perfil carregado. */
function formularioDe(perfil) {
  return {
    username: perfil?.username ?? '',
    bio: perfil?.bio ?? '',
    location: perfil?.location ?? '',
    favoriteCharacter: perfil?.favoriteCharacter ?? 'Shinji',
  };
}

export default function Profile() {
  const { user, profile, logout, patchProfile } = useAuth();
  const navigate = useNavigate();

  const [editando, setEditando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [status, setStatus] = useState({ tipo: null, texto: '' });
  const [erros, setErros] = useState({});
  const [meusPosts, setMeusPosts] = useState([]);
  const [carregandoPosts, setCarregandoPosts] = useState(true);

  const [form, setForm] = useState(() => formularioDe(profile));

  /**
   * Entra ou sai do modo de edição.
   *
   * O formulário é preenchido AQUI, no momento de abrir — não num
   * useEffect observando `profile`. Duas razões: o efeito disparava uma
   * renderização em cascata sempre que o perfil chegava do servidor, e,
   * pior, se o perfil fosse atualizado enquanto a pessoa digitava, o
   * efeito sobrescrevia o que ela tinha acabado de escrever.
   */
  function alternarEdicao() {
    setErros({});
    setEditando((estavaEditando) => {
      if (!estavaEditando) setForm(formularioDe(profile));
      return !estavaEditando;
    });
  }

  useEffect(() => {
    if (!user?.uid) return;
    let cancelado = false;

    (async () => {
      try {
        const posts = await theoryService.getDoAutor(user.uid, 12);
        if (!cancelado) setMeusPosts(posts);
      } catch {
        /* a lista fica vazia; não vale bloquear o perfil por isso */
      } finally {
        if (!cancelado) setCarregandoPosts(false);
      }
    })();

    return () => {
      cancelado = true;
    };
  }, [user?.uid]);

  const nome = profile?.username || user?.displayName || 'Piloto';
  const inicial = nome.charAt(0).toUpperCase();

  const desde = profile?.createdAt
    ? profile.createdAt.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
    : '—';

  async function salvar(evento) {
    evento.preventDefault();
    setStatus({ tipo: null, texto: '' });

    const validacao = {};
    const eNome = validarUsername(form.username);
    const eBio = validarTexto(form.bio, { max: LIMITES.bio.max, campo: 'A bio' });
    const eLocal = validarTexto(form.location, { max: LIMITES.local.max, campo: 'A localização' });

    if (eNome) validacao.username = eNome;
    if (eBio) validacao.bio = eBio;
    if (eLocal) validacao.location = eLocal;

    if (Object.keys(validacao).length > 0) {
      setErros(validacao);
      return;
    }

    setSalvando(true);
    setErros({});

    try {
      const salvos = await userService.updateUser(user.uid, form);
      // Atualiza o contexto direto, sem reler do servidor.
      patchProfile(salvos);
      setEditando(false);
      setStatus({ tipo: 'ok', texto: 'Perfil atualizado.' });
    } catch {
      setStatus({ tipo: 'erro', texto: 'Não foi possível salvar. Tente de novo.' });
    } finally {
      setSalvando(false);
    }
  }

  async function sair() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="perfil">
      {/* -------------------------------------------- Cabeçalho */}
      <header className="perfil__topo panel panel--lg hud-frame">
        <span className="avatar avatar--lg" aria-hidden="true">
          {inicial}
        </span>

        <div className="perfil__ident">
          <p className="term-label term-label--ok">
            <span className="status-dot" />
            Dossiê ativo
          </p>
          <h1 className="perfil__nome">{nome}</h1>
          <p className="perfil__email">{user?.email}</p>
        </div>

        <dl className="perfil__numeros">
          <div>
            <dt>Registros</dt>
            <dd>{carregandoPosts ? '—' : meusPosts.length}</dd>
          </div>
          <div>
            <dt>Unidade</dt>
            <dd>{profile?.favoriteCharacter ?? '—'}</dd>
          </div>
          <div>
            <dt>Membro desde</dt>
            <dd>{desde}</dd>
          </div>
        </dl>
      </header>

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

      <div className="perfil__layout">
        {/* ------------------------------------------- Dados */}
        <section className="panel perfil__dados" aria-labelledby="titulo-dados">
          <div className="perfil__dados-head">
            <h2 id="titulo-dados" className="perfil__subtitulo">
              Dados do piloto
            </h2>

            <button
              type="button"
              className="btn btn--outline btn--sm"
              onClick={alternarEdicao}
            >
              <FaPenToSquare aria-hidden="true" />
              {editando ? 'Cancelar' : 'Editar'}
            </button>
          </div>

          {editando ? (
            <form className="perfil__form" onSubmit={salvar} noValidate>
              <div className="field">
                <label className="field__label" htmlFor="p-username">
                  Nome de piloto
                </label>
                <input
                  id="p-username"
                  className="input"
                  type="text"
                  value={form.username}
                  onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                  maxLength={LIMITES.username.max}
                  aria-invalid={Boolean(erros.username)}
                  disabled={salvando}
                />
                {erros.username && (
                  <span className="field__hint field__hint--erro">{erros.username}</span>
                )}
              </div>

              <div className="field">
                <label className="field__label" htmlFor="p-bio">
                  Biografia
                </label>
                <textarea
                  id="p-bio"
                  className="input"
                  rows={4}
                  value={form.bio}
                  onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                  maxLength={LIMITES.bio.max}
                  placeholder="Conte alguma coisa sobre você…"
                  disabled={salvando}
                />
                <span className="field__counter">
                  {form.bio.length} / {LIMITES.bio.max}
                </span>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="p-unidade">
                  Unidade favorita
                </label>
                <select
                  id="p-unidade"
                  className="input"
                  value={form.favoriteCharacter}
                  onChange={(e) => setForm((f) => ({ ...f, favoriteCharacter: e.target.value }))}
                  disabled={salvando}
                >
                  {UNIDADES.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="p-local">
                  Localização
                </label>
                <input
                  id="p-local"
                  className="input"
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                  maxLength={LIMITES.local.max}
                  placeholder="Tokyo-3"
                  disabled={salvando}
                />
              </div>

              <button type="submit" className="btn btn--primary" disabled={salvando}>
                {salvando ? 'Salvando…' : 'Salvar alterações'}
              </button>
            </form>
          ) : (
            <>
              <p className="perfil__bio">
                {profile?.bio || <span className="perfil__vazio">Nenhuma biografia ainda.</span>}
              </p>

              <dl className="perfil__lista">
                <div>
                  <dt>Unidade favorita</dt>
                  <dd>{profile?.favoriteCharacter ?? '—'}</dd>
                </div>
                <div>
                  <dt>Localização</dt>
                  <dd>{profile?.location || '—'}</dd>
                </div>
                <div>
                  <dt>E-mail</dt>
                  <dd>{user?.email}</dd>
                </div>
              </dl>
            </>
          )}

          <div className="perfil__sair">
            <button type="button" className="btn btn--danger" onClick={sair}>
              <FaRightFromBracket aria-hidden="true" /> Sair da conta
            </button>
          </div>
        </section>

        {/* ---------------------------------------- Meus posts */}
        <section className="perfil__posts" aria-labelledby="titulo-posts">
          <h2 id="titulo-posts" className="perfil__subtitulo term-rule">
            Meus registros
          </h2>

          {carregandoPosts ? (
            <div className="loading-state">
              <div className="loader" />
              <p>Buscando registros</p>
            </div>
          ) : meusPosts.length === 0 ? (
            <div className="empty-state panel">
              <h3>Nenhum registro publicado</h3>
              <p>Suas publicações na comunidade aparecem aqui.</p>
            </div>
          ) : (
            <ul className="perfil__grade" role="list">
              {meusPosts.map((post) => (
                <li key={post.id} className="panel panel--sm perfil__post">
                  <h3>{post.title}</h3>
                  <p>{post.excerpt || post.content?.slice(0, 140)}</p>
                  <footer>
                    <span>
                      <FaHeart aria-hidden="true" /> {post.likesCount ?? 0}
                    </span>
                    <span>
                      <FaComment aria-hidden="true" /> {post.commentsCount ?? 0}
                    </span>
                    <time dateTime={post.createdAt?.toISOString()}>
                      {post.createdAt?.toLocaleDateString('pt-BR') ?? '—'}
                    </time>
                  </footer>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

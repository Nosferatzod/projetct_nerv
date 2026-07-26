import { useCallback, useEffect, useState } from 'react';
import {
  FaHeart,
  FaComment,
  FaMagnifyingGlass,
  FaPenToSquare,
  FaTriangleExclamation,
  FaCircleCheck,
  FaFire,
  FaClock,
} from 'react-icons/fa6';
import { theoryService } from '../services/firestoreService';
import { useAuth } from '../contexts/AuthContext';
import { validarTexto, LIMITES, podeEnviar } from '../lib/validation';
import '../styles/community.css';

const CATEGORIAS = [
  { id: 'all', nome: 'Tudo' },
  { id: 'characters', nome: 'Personagens' },
  { id: 'evas', nome: 'EVAs' },
  { id: 'plot', nome: 'Enredo' },
  { id: 'symbolism', nome: 'Simbolismo' },
  { id: 'endings', nome: 'Finais' },
  { id: 'theories', nome: 'Teorias' },
  { id: 'analysis', nome: 'Análises' },
];

const ORDENS = [
  { id: 'recentes', nome: 'Recentes', icone: FaClock },
  { id: 'populares', nome: 'Populares', icone: FaFire },
];

export default function Community() {
  const { user, profile } = useAuth();

  const [posts, setPosts] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [acabou, setAcabou] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [carregandoMais, setCarregandoMais] = useState(false);
  const [erroLista, setErroLista] = useState('');

  const [categoria, setCategoria] = useState('all');
  const [ordem, setOrdem] = useState('recentes');
  const [busca, setBusca] = useState('');

  const [rascunho, setRascunho] = useState({ titulo: '', conteudo: '', categoria: 'theories' });
  const [errosForm, setErrosForm] = useState({});
  const [statusForm, setStatusForm] = useState({ tipo: null, texto: '' });
  const [publicando, setPublicando] = useState(false);

  const nomeAutor = profile?.username || user?.displayName || 'Piloto anônimo';

  const buscarPagina = useCallback(
    async ({ reiniciar = false } = {}) => {
      if (reiniciar) {
        setCarregando(true);
        setErroLista('');
      } else {
        setCarregandoMais(true);
      }

      try {
        const resultado = await theoryService.listar({
          categoria,
          ordem,
          max: 12,
          cursor: reiniciar ? null : cursor,
        });

        // Anexa em vez de substituir quando é "carregar mais".
        setPosts((atual) => (reiniciar ? resultado.itens : [...atual, ...resultado.itens]));
        setCursor(resultado.cursor);
        setAcabou(resultado.acabou);
      } catch {
        setErroLista(
          'Não foi possível carregar os registros. Se o erro persistir, pode ser um índice do Firestore faltando — veja o console.'
        );
      } finally {
        setCarregando(false);
        setCarregandoMais(false);
      }
    },
    [categoria, ordem, cursor]
  );

  // Recarrega do zero quando filtro ou ordenação mudam. `cursor` está de
  // fora das dependências de propósito: incluí-lo faria o efeito rodar de
  // novo a cada página carregada, num laço infinito.
  useEffect(() => {
    let cancelado = false;

    (async () => {
      setCarregando(true);
      setErroLista('');
      try {
        const resultado = await theoryService.listar({ categoria, ordem, max: 12, cursor: null });
        if (cancelado) return;
        setPosts(resultado.itens);
        setCursor(resultado.cursor);
        setAcabou(resultado.acabou);
      } catch {
        if (!cancelado) {
          setErroLista('Não foi possível carregar os registros.');
        }
      } finally {
        if (!cancelado) setCarregando(false);
      }
    })();

    return () => {
      cancelado = true;
    };
  }, [categoria, ordem]);

  async function publicar(evento) {
    evento.preventDefault();
    setStatusForm({ tipo: null, texto: '' });

    if (!user) {
      setStatusForm({ tipo: 'erro', texto: 'Você precisa estar logado para publicar.' });
      return;
    }

    const erros = {};
    const eTitulo = validarTexto(rascunho.titulo, { ...LIMITES.tituloPost, campo: 'O título' });
    const eConteudo = validarTexto(rascunho.conteudo, {
      ...LIMITES.conteudoPost,
      campo: 'O conteúdo',
    });
    if (eTitulo) erros.titulo = eTitulo;
    if (eConteudo) erros.conteudo = eConteudo;

    if (Object.keys(erros).length > 0) {
      setErrosForm(erros);
      return;
    }

    const limite = podeEnviar('publicar-post', 15_000);
    if (!limite.ok) {
      setStatusForm({ tipo: 'erro', texto: limite.erro });
      return;
    }

    setPublicando(true);
    setErrosForm({});

    try {
      await theoryService.criar({
        title: rascunho.titulo,
        content: rascunho.conteudo,
        category: rascunho.categoria,
        authorId: user.uid,
        authorName: nomeAutor,
      });

      setRascunho({ titulo: '', conteudo: '', categoria: 'theories' });
      setStatusForm({ tipo: 'ok', texto: 'Registro publicado.' });
      await buscarPagina({ reiniciar: true });
    } catch {
      setStatusForm({
        tipo: 'erro',
        texto: 'A publicação foi recusada. Verifique se o conteúdo respeita os limites.',
      });
    } finally {
      setPublicando(false);
    }
  }

  async function curtir(post) {
    if (!user) return;

    const jaCurtido = post.likes?.includes(user.uid) ?? false;

    // Atualização otimista: a interface responde na hora e é revertida se
    // a escrita falhar. Esperar o round-trip faz o coração parecer travado.
    setPosts((atual) =>
      atual.map((p) =>
        p.id === post.id
          ? {
              ...p,
              likesCount: (p.likesCount ?? 0) + (jaCurtido ? -1 : 1),
              likes: jaCurtido
                ? (p.likes ?? []).filter((id) => id !== user.uid)
                : [...(p.likes ?? []), user.uid],
            }
          : p
      )
    );

    try {
      await theoryService.alternarCurtida(post.id, user.uid, jaCurtido);
    } catch {
      // Reverte para o estado anterior.
      setPosts((atual) =>
        atual.map((p) =>
          p.id === post.id
            ? {
                ...p,
                likesCount: (p.likesCount ?? 0) + (jaCurtido ? 1 : -1),
                likes: jaCurtido
                  ? [...(p.likes ?? []), user.uid]
                  : (p.likes ?? []).filter((id) => id !== user.uid),
              }
            : p
        )
      );
    }
  }

  // A busca é local, sobre o que já está carregado. O Firestore não faz
  // busca textual; para busca de verdade seria preciso Algolia ou
  // Typesense. Isso está dito na interface para não parecer bug.
  const termo = busca.trim().toLowerCase();
  const visiveis = termo
    ? posts.filter(
        (p) =>
          p.title?.toLowerCase().includes(termo) ||
          p.content?.toLowerCase().includes(termo) ||
          p.authorName?.toLowerCase().includes(termo)
      )
    : posts;

  const restanteConteudo = LIMITES.conteudoPost.max - rascunho.conteudo.length;

  return (
    <div className="com">
      <header className="page-head">
        <p className="term-label term-label--accent">Canal aberto</p>
        <h1 className="page-head__title">
          Comuni<em>dade</em>
        </h1>
        <p className="page-head__sub">
          Teorias, análises e feedback sobre o site. Escreva com calma — o
          mínimo é {LIMITES.conteudoPost.min} caracteres.
        </p>
      </header>

      {/* ------------------------------------------- Novo registro */}
      <section className="editor panel panel--lg" aria-labelledby="titulo-editor">
        <h2 id="titulo-editor" className="editor__titulo">
          <FaPenToSquare aria-hidden="true" /> Novo registro
        </h2>

        <div aria-live="polite">
          {statusForm.tipo === 'erro' && (
            <p className="alert alert--error">
              <FaTriangleExclamation aria-hidden="true" />
              <span>{statusForm.texto}</span>
            </p>
          )}
          {statusForm.tipo === 'ok' && (
            <p className="alert alert--success">
              <FaCircleCheck aria-hidden="true" />
              <span>{statusForm.texto}</span>
            </p>
          )}
        </div>

        <form className="editor__form" onSubmit={publicar} noValidate>
          <div className="field">
            <label className="field__label" htmlFor="post-titulo">
              Título
            </label>
            <input
              id="post-titulo"
              className="input"
              type="text"
              value={rascunho.titulo}
              onChange={(e) => setRascunho((r) => ({ ...r, titulo: e.target.value }))}
              placeholder="Sobre o significado do episódio 26…"
              maxLength={LIMITES.tituloPost.max}
              aria-invalid={Boolean(errosForm.titulo)}
              disabled={publicando}
            />
            {errosForm.titulo && (
              <span className="field__hint field__hint--erro">{errosForm.titulo}</span>
            )}
          </div>

          <div className="field">
            <label className="field__label" htmlFor="post-conteudo">
              Conteúdo
            </label>
            <textarea
              id="post-conteudo"
              className="input"
              rows={8}
              value={rascunho.conteudo}
              onChange={(e) => setRascunho((r) => ({ ...r, conteudo: e.target.value }))}
              placeholder="Desenvolva sua ideia…"
              maxLength={LIMITES.conteudoPost.max}
              aria-invalid={Boolean(errosForm.conteudo)}
              disabled={publicando}
            />

            <span
              className="field__counter"
              data-near-limit={restanteConteudo < 400 || undefined}
              data-over-limit={restanteConteudo < 0 || undefined}
            >
              {rascunho.conteudo.length} / {LIMITES.conteudoPost.max}
              {rascunho.conteudo.length < LIMITES.conteudoPost.min &&
                ` · faltam ${LIMITES.conteudoPost.min - rascunho.conteudo.length}`}
            </span>

            {errosForm.conteudo && (
              <span className="field__hint field__hint--erro">{errosForm.conteudo}</span>
            )}
          </div>

          <div className="editor__acoes">
            <div className="field editor__categoria">
              <label className="field__label" htmlFor="post-categoria">
                Categoria
              </label>
              <select
                id="post-categoria"
                className="input"
                value={rascunho.categoria}
                onChange={(e) => setRascunho((r) => ({ ...r, categoria: e.target.value }))}
                disabled={publicando}
              >
                {CATEGORIAS.filter((c) => c.id !== 'all').map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn btn--primary btn--lg" disabled={publicando}>
              {publicando ? 'Publicando…' : 'Publicar'}
            </button>
          </div>
        </form>
      </section>

      {/* ------------------------------------------------ Filtros */}
      <section className="filtros" aria-label="Filtros">
        <div className="search com__busca">
          <FaMagnifyingGlass aria-hidden="true" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Filtrar registros carregados…"
            aria-label="Filtrar registros"
          />
        </div>

        <div className="filtros__ordem" role="group" aria-label="Ordenar por">
          {ORDENS.map(({ id, nome, icone: Icone }) => (
            <button
              key={id}
              type="button"
              className={`chip ${ordem === id ? 'chip--on' : ''}`}
              onClick={() => setOrdem(id)}
              aria-pressed={ordem === id}
            >
              <Icone aria-hidden="true" /> {nome}
            </button>
          ))}
        </div>

        <div className="filtros__cats scroll-x" role="group" aria-label="Categoria">
          {CATEGORIAS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`chip ${categoria === c.id ? 'chip--on' : ''}`}
              onClick={() => setCategoria(c.id)}
              aria-pressed={categoria === c.id}
            >
              {c.nome}
            </button>
          ))}
        </div>
      </section>

      {/* -------------------------------------------------- Lista */}
      <section aria-label="Registros" aria-live="polite">
        {carregando ? (
          <div className="loading-state">
            <div className="loader" />
            <p>Sincronizando com o arquivo</p>
          </div>
        ) : erroLista ? (
          <div className="empty-state panel">
            <h3>Falha na leitura</h3>
            <p>{erroLista}</p>
          </div>
        ) : visiveis.length === 0 ? (
          <div className="empty-state panel">
            <h3>Nenhum registro</h3>
            <p>
              {termo
                ? `Nada carregado corresponde a "${busca}". A busca é feita apenas sobre os registros já carregados.`
                : 'Seja o primeiro a publicar nesta categoria.'}
            </p>
          </div>
        ) : (
          <>
            <ul className="com__grade" role="list">
              {visiveis.map((post) => {
                const curtiu = post.likes?.includes(user?.uid) ?? false;
                const nomeCategoria =
                  CATEGORIAS.find((c) => c.id === post.category)?.nome ?? 'Geral';

                return (
                  <li key={post.id}>
                    <article className="post panel panel--interactive">
                      <header className="post__head">
                        <span className="avatar avatar--sm" aria-hidden="true">
                          {post.authorInitial || post.authorName?.charAt(0) || 'P'}
                        </span>
                        <div className="post__autor">
                          <p className="post__nome">{post.authorName}</p>
                          <p className="post__data">
                            {post.createdAt ? (
                              <time dateTime={post.createdAt.toISOString()}>
                                {post.createdAt.toLocaleDateString('pt-BR')}
                              </time>
                            ) : (
                              '—'
                            )}
                          </p>
                        </div>
                        <span className="tag">{nomeCategoria}</span>
                      </header>

                      <h3 className="post__titulo">{post.title}</h3>
                      <p className="post__resumo">
                        {post.excerpt || post.content?.slice(0, 200)}
                      </p>

                      <footer className="post__rodape">
                        <button
                          type="button"
                          className={`post__acao ${curtiu ? 'is-on' : ''}`}
                          onClick={() => curtir(post)}
                          disabled={!user}
                          aria-pressed={curtiu}
                          aria-label={curtiu ? 'Remover curtida' : 'Curtir'}
                        >
                          <FaHeart aria-hidden="true" />
                          <span>{post.likesCount ?? 0}</span>
                        </button>

                        <span className="post__acao">
                          <FaComment aria-hidden="true" />
                          <span>{post.commentsCount ?? 0}</span>
                        </span>

                        <span className="post__views">{post.views ?? 0} acessos</span>
                      </footer>
                    </article>
                  </li>
                );
              })}
            </ul>

            {!acabou && !termo && (
              <div className="com__mais">
                <button
                  type="button"
                  className="btn btn--outline btn--lg"
                  onClick={() => buscarPagina()}
                  disabled={carregandoMais}
                >
                  {carregandoMais ? 'Carregando…' : 'Carregar mais'}
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FaUsers,
  FaComments,
  FaHeart,
  FaEye,
  FaArrowRight,
  FaImages,
} from 'react-icons/fa6';
import { statsService, theoryService } from '../services/firestoreService';
import { useAuth } from '../contexts/AuthContext';
import CharactersSlider from '../components/CharactersSlider';
import '../styles/home.css';

/** Abrevia números grandes: 1234 → 1,2k. */
function formatarNumero(valor) {
  const n = Number(valor) || 0;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace('.', ',')}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace('.', ',')}k`;
  return String(n);
}

/** "há 3 dias", "agora mesmo" — sem depender de biblioteca de datas. */
function tempoRelativo(data) {
  if (!data) return '—';

  const segundos = Math.floor((Date.now() - data.getTime()) / 1000);
  if (segundos < 60) return 'agora mesmo';
  if (segundos < 3600) return `há ${Math.floor(segundos / 60)} min`;
  if (segundos < 86_400) return `há ${Math.floor(segundos / 3600)} h`;
  if (segundos < 604_800) return `há ${Math.floor(segundos / 86_400)} d`;
  return data.toLocaleDateString('pt-BR');
}

const METRICAS = [
  { chave: 'usuarios', rotulo: 'Pilotos registrados', icone: FaUsers, cor: 'var(--lcl-blue)' },
  { chave: 'posts', rotulo: 'Registros publicados', icone: FaComments, cor: 'var(--nerv-red)' },
  { chave: 'curtidas', rotulo: 'Sync rate acumulado', icone: FaHeart, cor: 'var(--nerv-amber)' },
  { chave: 'visualizacoes', rotulo: 'Acessos ao arquivo', icone: FaEye, cor: 'var(--magi-green)' },
];

export default function Home() {
  const { profile, user } = useAuth();
  const [resumo, setResumo] = useState(null);
  const [destaques, setDestaques] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);

  const nome = profile?.username || user?.displayName || 'Piloto';

  useEffect(() => {
    // `cancelado` evita atualizar estado depois que o componente sai da
    // tela — no StrictMode do React 19 o efeito roda duas vezes em dev, e
    // sem isso o console enche de aviso de update em componente desmontado.
    let cancelado = false;

    async function carregar() {
      try {
        // Em paralelo: as duas consultas são independentes, não faz
        // sentido esperar uma terminar para começar a outra.
        const [dadosResumo, dadosDestaques] = await Promise.all([
          statsService.getResumo(),
          theoryService.getDestaques(6),
        ]);

        if (cancelado) return;
        setResumo(dadosResumo);
        setDestaques(dadosDestaques);
      } catch {
        if (!cancelado) setErro(true);
      } finally {
        if (!cancelado) setCarregando(false);
      }
    }

    carregar();
    return () => {
      cancelado = true;
    };
  }, []);

  return (
    <div className="home">
      {/* ---------------------------------------------------- HERO */}
      <section className="hero panel panel--lg hud-frame">
        <p className="term-label term-label--ok">
          <span className="status-dot" />
          Conexão estabelecida · bem-vindo, {nome}
        </p>

        <h1 className="hero__titulo">
          NERV
          <span className="hero__kana" aria-hidden="true">
            特務機関ネルフ
          </span>
        </h1>

        <p className="hero__texto">
          Arquivo aberto de Neon Genesis Evangelion: linha do tempo completa,
          análise episódio a episódio, wallpapers e edits. Projeto experimental,
          em construção contínua.
        </p>

        <div className="hero__acoes">
          <Link to="/community" className="btn btn--primary btn--lg">
            Explorar registros <FaArrowRight aria-hidden="true" />
          </Link>
          <Link to="/story" className="btn btn--outline btn--lg">
            Ver a linha do tempo
          </Link>
        </div>
      </section>

      {/* ------------------------------------------------ MÉTRICAS */}
      <section className="secao" aria-labelledby="titulo-metricas">
        <header className="secao__head term-rule">
          <h2 id="titulo-metricas" className="secao__titulo">
            Status do sistema
          </h2>
        </header>

        <div className="metricas">
          {METRICAS.map(({ chave, rotulo, icone: Icone, cor }) => (
            <article key={chave} className="metrica panel panel--sm" style={{ '--accent': cor }}>
              <span className="metrica__icone" style={{ color: cor }}>
                <Icone aria-hidden="true" />
              </span>

              <div className="metrica__dados">
                {/* Esqueleto do tamanho final do número: quando o dado
                    chega, nada se move na tela. */}
                {carregando ? (
                  <span className="skeleton metrica__skeleton" aria-hidden="true" />
                ) : (
                  <span className="metric" style={{ '--metric-color': cor }}>
                    {formatarNumero(resumo?.[chave])}
                  </span>
                )}
                <span className="metrica__rotulo">{rotulo}</span>
              </div>

              <div className="gauge__track metrica__barra" aria-hidden="true">
                <div
                  className="gauge__fill"
                  style={{
                    '--gauge-color': cor,
                    width: carregando ? '0%' : `${Math.min(100, (resumo?.[chave] ?? 0) * 2 + 12)}%`,
                  }}
                />
              </div>
            </article>
          ))}
        </div>

        {resumo?.estimado && (
          <p className="secao__nota">
            Somatórios calculados sobre os 100 registros mais recentes.
          </p>
        )}
      </section>

      {/* --------------------------------------------- PERSONAGENS */}
      <section className="secao" aria-labelledby="titulo-personagens">
        <header className="secao__head term-rule">
          <h2 id="titulo-personagens" className="secao__titulo">
            Fichas de pessoal
          </h2>
        </header>

        <CharactersSlider />
      </section>

      {/* ------------------------------------------------ DESTAQUES */}
      <section className="secao" aria-labelledby="titulo-destaques">
        <header className="secao__head term-rule">
          <h2 id="titulo-destaques" className="secao__titulo">
            Registros em destaque
          </h2>
          <Link to="/community" className="secao__link">
            Ver todos <FaArrowRight aria-hidden="true" />
          </Link>
        </header>

        {carregando ? (
          <div className="destaques">
            {/* Placeholders na mesma grade dos cards reais. */}
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="skeleton destaque__skeleton" aria-hidden="true" />
            ))}
          </div>
        ) : erro ? (
          <div className="empty-state panel">
            <h3>Não foi possível carregar</h3>
            <p>
              A conexão com o arquivo falhou. Recarregue a página ou tente de
              novo em alguns instantes.
            </p>
          </div>
        ) : destaques.length === 0 ? (
          <div className="empty-state panel">
            <h3>Arquivo vazio</h3>
            <p>Ninguém publicou nada ainda. Seja o primeiro.</p>
            <Link to="/community" className="btn btn--primary">
              Escrever o primeiro registro
            </Link>
          </div>
        ) : (
          <div className="destaques">
            {destaques.map((post, indice) => (
              <article
                key={post.id}
                className="destaque panel panel--interactive"
                style={{ '--indice': indice }}
              >
                <span className="destaque__rank" aria-hidden="true">
                  {String(indice + 1).padStart(2, '0')}
                </span>

                <header className="destaque__autor">
                  <span className="avatar avatar--sm" aria-hidden="true">
                    {post.authorInitial || post.authorName?.charAt(0) || 'P'}
                  </span>
                  <div>
                    <p className="destaque__nome">{post.authorName || 'Piloto anônimo'}</p>
                    <p className="destaque__meta">
                      <time dateTime={post.createdAt?.toISOString()}>
                        {tempoRelativo(post.createdAt)}
                      </time>
                      {' · '}
                      {formatarNumero(post.views)} acessos
                    </p>
                  </div>
                </header>

                <h3 className="destaque__titulo">{post.title}</h3>
                <p className="destaque__resumo">{post.excerpt || post.content?.slice(0, 180)}</p>

                <footer className="destaque__rodape">
                  <span className="destaque__stat">
                    <FaHeart aria-hidden="true" /> {formatarNumero(post.likesCount)}
                  </span>
                  <span className="destaque__stat">
                    <FaComments aria-hidden="true" /> {formatarNumero(post.commentsCount)}
                  </span>
                  <span className="tag">{post.category || 'geral'}</span>
                </footer>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ------------------------------------------------------ CTA */}
      <section className="cta panel panel--lg hud-frame">
        <p className="term-label term-label--accent">Arquivo visual</p>
        <h2 className="cta__titulo">Procurando um wallpaper novo?</h2>
        <p className="cta__texto">
          49 imagens em alta resolução, prontas para desktop e celular.
        </p>
        <Link to="/wallpapers" className="btn btn--primary btn--lg">
          <FaImages aria-hidden="true" /> Abrir galeria
        </Link>
      </section>
    </div>
  );
}

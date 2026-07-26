import { useEffect, useRef, useState } from 'react';
import {
  FaPlay,
  FaPause,
  FaBackwardStep,
  FaForwardStep,
  FaDownload,
  FaTriangleExclamation,
} from 'react-icons/fa6';
import SmartImage from '../components/media/SmartImage';
import '../styles/edits.css';

/**
 * Catálogo dos edits.
 *
 * Cada `arquivo` tem um poster derivado do mesmo nome-base. O componente
 * antigo montava o caminho como `/videos-thumbnails/…` (com hífen) mas a
 * pasta real é `/video-thumbnails/` — por isso NENHUM poster carregava e
 * todo vídeo abria com um retângulo preto.
 */
const EDITS = [
  {
    id: 1,
    arquivo: 'eva01.mp4',
    titulo: 'i want to die in your arms',
    artista: 'EKKSTACY (prod. Manget$u)',
    creditos: 'ＴＲＡＳＨ 新 ドラゴン',
    tags: ['ekkstacy', 'melancólico'],
  },
  {
    id: 2,
    arquivo: 'eva02.mp4',
    titulo: 'In My Room',
    artista: 'Mad Kelly',
    creditos: 'ＴＲＡＳＨ 新 ドラゴン',
    tags: ['rei', 'ayanami', 'emotional'],
  },
  {
    id: 3,
    arquivo: 'eva03.mp4',
    titulo: 'i walk this earth all by myself',
    artista: 'EKKSTACY',
    creditos: 'ＴＲＡＳＨ 新 ドラゴン',
    tags: ['ekkstacy', 'compilação'],
  },
  {
    id: 4,
    arquivo: 'eva04.mp4',
    titulo: 'She is',
    artista: '⚬ RAZEGOD ✝︎',
    creditos: 'ＴＲＡＳＨ 新 ドラゴン',
    tags: ['razegod', 'highlights'],
  },
];

const poster = (arquivo) => `/video-thumbnails/${arquivo.replace('.mp4', '.jpg')}`;

export default function Edits() {
  const [atual, setAtual] = useState(0);
  const [tocando, setTocando] = useState(false);
  const [erroVideo, setErroVideo] = useState(false);
  const videoRef = useRef(null);
  // Só passa a dar autoplay depois que a pessoa interagir uma vez. Sem
  // isso, abrir a página dispara o download de um MP4 de ~60 MB.
  const jaInteragiu = useRef(false);

  const edit = EDITS[atual];

  // Troca de faixa: recarrega o vídeo e só toca se a pessoa já estava
  // assistindo. `load()` é necessário porque mudar o `src` sozinho não
  // reinicia o elemento em todos os navegadores.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    setErroVideo(false);
    video.load();

    if (jaInteragiu.current) {
      video.play().catch(() => setTocando(false));
    }
  }, [atual]);

  function alternarPlay() {
    const video = videoRef.current;
    if (!video) return;

    jaInteragiu.current = true;

    if (video.paused) {
      video.play().catch(() => setTocando(false));
    } else {
      video.pause();
    }
  }

  function irPara(indice) {
    jaInteragiu.current = true;
    setAtual((indice + EDITS.length) % EDITS.length);
  }

  function baixar() {
    const link = document.createElement('a');
    link.href = `/videos/${edit.arquivo}`;
    link.download = edit.arquivo;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  return (
    <div className="edits">
      <header className="page-head">
        <p className="term-label term-label--accent">Arquivo de vídeo · {EDITS.length} faixas</p>
        <h1 className="page-head__title">
          Ed<em>its</em>
        </h1>
        <p className="page-head__sub">
          Edits da comunidade. Todos os créditos de edição vão para os canais
          originais indicados em cada faixa.
        </p>
      </header>

      <div className="edits__layout">
        {/* ------------------------------------------------ Player */}
        <section className="player panel panel--flush" aria-label="Reprodutor">
          <div className="player__palco">
            {erroVideo ? (
              <div className="player__erro">
                <FaTriangleExclamation aria-hidden="true" />
                <p>Não foi possível carregar este vídeo.</p>
                <p className="player__erro-arq">/videos/{edit.arquivo}</p>
              </div>
            ) : (
              <video
                ref={videoRef}
                className="player__video"
                poster={poster(edit.arquivo)}
                controls
                playsInline
                /* preload="none" é o ponto central: sem ele o navegador
                   começa a baixar dezenas de MB antes de qualquer clique. */
                preload="none"
                onPlay={() => setTocando(true)}
                onPause={() => setTocando(false)}
                onError={() => setErroVideo(true)}
              >
                <source src={`/videos/${edit.arquivo}`} type="video/mp4" />
                Seu navegador não suporta vídeo HTML5.
              </video>
            )}
          </div>

          <div className="player__controles">
            <button
              type="button"
              className="btn btn--ghost btn--icon"
              onClick={() => irPara(atual - 1)}
              aria-label="Faixa anterior"
            >
              <FaBackwardStep aria-hidden="true" />
            </button>

            <button
              type="button"
              className="player__play"
              onClick={alternarPlay}
              aria-label={tocando ? 'Pausar' : 'Reproduzir'}
            >
              {tocando ? <FaPause aria-hidden="true" /> : <FaPlay aria-hidden="true" />}
            </button>

            <button
              type="button"
              className="btn btn--ghost btn--icon"
              onClick={() => irPara(atual + 1)}
              aria-label="Próxima faixa"
            >
              <FaForwardStep aria-hidden="true" />
            </button>

            <span className="player__pos" aria-hidden="true">
              {String(atual + 1).padStart(2, '0')} / {String(EDITS.length).padStart(2, '0')}
            </span>
          </div>

          <div className="player__info">
            <h2 className="player__titulo">{edit.titulo}</h2>
            <p className="player__artista">{edit.artista}</p>

            <p className="player__creditos">
              <span className="term-label">Edição</span> {edit.creditos}
            </p>

            <ul className="player__tags" role="list">
              {edit.tags.map((tag) => (
                <li key={tag} className="tag">
                  {tag}
                </li>
              ))}
            </ul>

            <button type="button" className="btn btn--outline" onClick={baixar}>
              <FaDownload aria-hidden="true" /> Baixar arquivo
            </button>
          </div>
        </section>

        {/* --------------------------------------------- Playlist */}
        <aside className="playlist" aria-label="Lista de faixas">
          <p className="term-label term-rule">Todas as faixas</p>

          <ul className="playlist__lista" role="list">
            {EDITS.map((item, indice) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={`faixa ${indice === atual ? 'faixa--ativa' : ''}`}
                  onClick={() => irPara(indice)}
                  aria-current={indice === atual}
                >
                  <SmartImage
                    className="faixa__thumb"
                    src={poster(item.arquivo)}
                    alt=""
                    ratio="16 / 9"
                  />

                  <span className="faixa__dados">
                    <span className="faixa__num" aria-hidden="true">
                      {String(indice + 1).padStart(2, '0')}
                    </span>
                    <span className="faixa__titulo">{item.titulo}</span>
                    <span className="faixa__artista">{item.artista}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}

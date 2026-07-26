import { useEffect, useRef, useState } from 'react';
import './video-background.css';

/**
 * Vídeo de fundo — versão com freios.
 *
 * O componente antigo montava `<video autoPlay loop muted>` apontando para
 * `/videos/eva-background.mp4`, que tem 73 MB. Isso era baixado em TODA
 * página logada, sem poster, sem `preload="none"`, sem checar conexão. Em
 * 4G isso é um minuto de espera e um pedaço grande do plano de dados da
 * pessoa; em hospedagem gratuita, estoura a cota de banda sozinho.
 *
 * Agora o comportamento é:
 *   1. mostra o poster (imagem leve) imediatamente;
 *   2. só busca o vídeo se TODAS as condições abaixo forem verdadeiras:
 *        - a tela é grande o bastante para o vídeo fazer diferença;
 *        - o usuário não pediu "reduzir movimento" no sistema;
 *        - o navegador não sinaliza economia de dados;
 *        - a conexão estimada não é 2G/3G lento;
 *   3. adia a busca para quando o navegador estiver ocioso, para não
 *      competir com o carregamento do conteúdo de verdade;
 *   4. pausa quando a aba perde o foco (economiza CPU e bateria).
 *
 * Por padrão o site usa <NervBackdrop>, que é um SVG de ~2 KB. Este
 * componente existe para quem quiser o vídeo em uma tela específica,
 * cônscio do custo.
 */

const FONTES = {
  eva: { video: '/videos/eva-background.mp4', poster: '/video-thumbnails/eva01.jpg' },
  login: { video: '/videos/login-background.mp4', poster: '/video-thumbnails/eva02.jpg' },
  profile: { video: '/videos/profile-background.mp4', poster: '/video-thumbnails/eva03.jpg' },
};

/** Decide se vale a pena gastar a banda do usuário com o vídeo. */
function deveCarregarVideo() {
  if (typeof window === 'undefined') return false;

  // Tela pequena: o vídeo fica recortado e é justamente onde a conexão
  // costuma ser medida e a bateria, escassa.
  if (window.innerWidth < 1024) return false;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;

  // Network Information API: presente no Chrome/Edge/Android, ausente no
  // Safari e Firefox. Quando ausente, seguimos em frente.
  const conexao = navigator.connection;
  if (conexao) {
    if (conexao.saveData) return false;
    if (['slow-2g', '2g', '3g'].includes(conexao.effectiveType)) return false;
  }

  return true;
}

export default function VideoBackground({ type = 'eva', src, poster, overlay = true }) {
  const [ativo, setAtivo] = useState(false);
  const videoRef = useRef(null);

  const fonte = FONTES[type] ?? FONTES.eva;
  const urlVideo = src ?? fonte.video;
  const urlPoster = poster ?? fonte.poster;

  useEffect(() => {
    if (!deveCarregarVideo()) return;

    // requestIdleCallback deixa o vídeo para depois do conteúdo principal.
    // Safari ainda não implementa, daí o fallback com setTimeout.
    const agendar = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 1200));
    const cancelar = window.cancelIdleCallback ?? clearTimeout;

    const id = agendar(() => setAtivo(true), { timeout: 3000 });
    return () => cancelar(id);
  }, []);

  // Pausa quando a aba sai de vista: um vídeo em loop numa aba de fundo
  // continua decodificando frames e comendo bateria à toa.
  useEffect(() => {
    if (!ativo) return;

    function aoMudarVisibilidade() {
      const video = videoRef.current;
      if (!video) return;

      if (document.hidden) {
        video.pause();
      } else {
        // play() devolve uma promise que rejeita se o autoplay for
        // bloqueado; sem o catch isso vira "unhandled rejection" no console.
        video.play().catch(() => {});
      }
    }

    document.addEventListener('visibilitychange', aoMudarVisibilidade);
    return () => document.removeEventListener('visibilitychange', aoMudarVisibilidade);
  }, [ativo]);

  return (
    <div className="videobg" aria-hidden="true">
      {/* O poster sempre existe: é o que aparece enquanto (ou caso) o
          vídeo não carregue. Sem ele o fundo pisca preto. */}
      <img className="videobg__poster" src={urlPoster} alt="" loading="eager" decoding="async" />

      {ativo && (
        <video
          ref={videoRef}
          className="videobg__video"
          src={urlVideo}
          poster={urlPoster}
          autoPlay
          loop
          muted
          playsInline
          preload="none"
          tabIndex={-1}
          onCanPlay={(e) => e.currentTarget.classList.add('is-ready')}
        />
      )}

      {overlay && <div className="videobg__overlay" />}
    </div>
  );
}

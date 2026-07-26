import { useEffect, useMemo, useState } from 'react';
import { FaDownload, FaHeart, FaMagnifyingGlass, FaXmark, FaExpand } from 'react-icons/fa6';
import SmartImage from '../components/media/SmartImage';
import '../styles/wallpapers.css';

const TOTAL = 49;
const POR_PAGINA = 12;
const CHAVE_FAVORITOS = 'nerv:wallpapers:favoritos';

/**
 * Catálogo dos wallpapers.
 *
 * Montado UMA vez, fora do componente. Antes isto ficava no corpo do
 * componente e usava `Math.random()` para downloads e curtidas — ou seja,
 * os números mudavam a cada renderização, e eram inventados de qualquer
 * forma. Números falsos que se contradizem na tela são pior do que não
 * ter número nenhum, então foram removidos.
 */
const WALLPAPERS = Array.from({ length: TOTAL }, (_, i) => ({
  id: i + 1,
  titulo: `Registro ${String(i + 1).padStart(3, '0')}`,
  url: `/wallpapers/${i + 1}.jpg`,
}));

/** Lê os favoritos salvos, tolerando localStorage bloqueado ou corrompido. */
function lerFavoritos() {
  try {
    const bruto = localStorage.getItem(CHAVE_FAVORITOS);
    const lista = bruto ? JSON.parse(bruto) : [];
    return new Set(Array.isArray(lista) ? lista : []);
  } catch {
    return new Set();
  }
}

export default function Wallpapers() {
  const [busca, setBusca] = useState('');
  const [soFavoritos, setSoFavoritos] = useState(false);
  const [favoritos, setFavoritos] = useState(lerFavoritos);
  const [visiveis, setVisiveis] = useState(POR_PAGINA);
  const [ampliado, setAmpliado] = useState(null);

  // Persiste os favoritos. Envolvido em try porque em navegação privada
  // do Safari o localStorage lança ao escrever.
  useEffect(() => {
    try {
      localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify([...favoritos]));
    } catch {
      /* sem persistência é aceitável — a sessão atual continua funcionando */
    }
  }, [favoritos]);

  // Escape fecha o visualizador ampliado.
  useEffect(() => {
    if (!ampliado) return;

    function aoTeclar(e) {
      if (e.key === 'Escape') setAmpliado(null);
    }

    const anterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', aoTeclar);

    return () => {
      document.body.style.overflow = anterior;
      document.removeEventListener('keydown', aoTeclar);
    };
  }, [ampliado]);

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return WALLPAPERS.filter((w) => {
      if (soFavoritos && !favoritos.has(w.id)) return false;
      if (termo && !w.titulo.toLowerCase().includes(termo)) return false;
      return true;
    });
  }, [busca, soFavoritos, favoritos]);

  /**
   * Toda mudança de filtro volta para a primeira "página" — senão a pessoa
   * filtra e continua vendo 36 itens de um resultado de 4.
   *
   * Isto é feito nos handlers, não num useEffect que observa os filtros:
   * um efeito que chama setState provoca uma segunda renderização em
   * cascata a cada tecla digitada na busca.
   */
  function alterarBusca(valor) {
    setBusca(valor);
    setVisiveis(POR_PAGINA);
  }

  function alternarSoFavoritos() {
    setSoFavoritos((v) => !v);
    setVisiveis(POR_PAGINA);
  }

  const mostrando = filtrados.slice(0, visiveis);
  const temMais = visiveis < filtrados.length;

  function alternarFavorito(id) {
    setFavoritos((atual) => {
      const proximo = new Set(atual);
      if (proximo.has(id)) proximo.delete(id);
      else proximo.add(id);
      return proximo;
    });
  }

  /**
   * Baixa o arquivo. O atributo `download` só funciona em mesma origem —
   * como as imagens estão em /public, funciona. Para arquivos externos o
   * navegador ignora e apenas abre a imagem.
   */
  function baixar(wallpaper) {
    const link = document.createElement('a');
    link.href = wallpaper.url;
    link.download = `nerv-${wallpaper.titulo.toLowerCase().replace(/\s+/g, '-')}.jpg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  return (
    <div className="wp">
      <header className="page-head">
        <p className="term-label term-label--accent">Arquivo visual · {TOTAL} registros</p>
        <h1 className="page-head__title">
          Wall<em>papers</em>
        </h1>
        <p className="page-head__sub">
          Imagens em alta resolução. Clique para ampliar, use o coração para
          guardar os seus favoritos — a lista fica salva neste navegador.
        </p>
      </header>

      <div className="wp__controles">
        <div className="search wp__busca">
          <FaMagnifyingGlass aria-hidden="true" />
          <input
            type="search"
            value={busca}
            onChange={(e) => alterarBusca(e.target.value)}
            placeholder="Buscar por número do registro…"
            aria-label="Buscar wallpapers"
          />
        </div>

        <button
          type="button"
          className={`btn ${soFavoritos ? 'btn--primary' : 'btn--outline'}`}
          onClick={alternarSoFavoritos}
          aria-pressed={soFavoritos}
        >
          <FaHeart aria-hidden="true" />
          Favoritos ({favoritos.size})
        </button>
      </div>

      {/* Contagem anunciada a leitores de tela quando o filtro muda. */}
      <p className="wp__contagem" aria-live="polite">
        {filtrados.length} {filtrados.length === 1 ? 'registro' : 'registros'}
      </p>

      {filtrados.length === 0 ? (
        <div className="empty-state panel">
          <h3>Nenhum registro encontrado</h3>
          <p>
            {soFavoritos
              ? 'Você ainda não marcou nenhum favorito.'
              : `Nada corresponde a "${busca}".`}
          </p>
        </div>
      ) : (
        <>
          <ul className="wp__grade" role="list">
            {mostrando.map((wallpaper, indice) => {
              const favorito = favoritos.has(wallpaper.id);

              return (
                <li key={wallpaper.id} className="wpcard panel panel--sm panel--flush">
                  <button
                    type="button"
                    className="wpcard__abrir"
                    onClick={() => setAmpliado(wallpaper)}
                    aria-label={`Ampliar ${wallpaper.titulo}`}
                  >
                    <SmartImage
                      src={wallpaper.url}
                      alt={`Wallpaper ${wallpaper.titulo}`}
                      ratio="16 / 10"
                      /* Só a primeira fileira carrega com prioridade; o
                         resto entra por lazy conforme a rolagem. */
                      priority={indice < 3}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                    <span className="wpcard__lupa" aria-hidden="true">
                      <FaExpand />
                    </span>
                  </button>

                  <div className="wpcard__barra">
                    <span className="wpcard__titulo">{wallpaper.titulo}</span>

                    <div className="wpcard__acoes">
                      <button
                        type="button"
                        className={`wpcard__btn ${favorito ? 'is-on' : ''}`}
                        onClick={() => alternarFavorito(wallpaper.id)}
                        aria-pressed={favorito}
                        aria-label={
                          favorito
                            ? `Remover ${wallpaper.titulo} dos favoritos`
                            : `Adicionar ${wallpaper.titulo} aos favoritos`
                        }
                      >
                        <FaHeart aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        className="wpcard__btn"
                        onClick={() => baixar(wallpaper)}
                        aria-label={`Baixar ${wallpaper.titulo}`}
                      >
                        <FaDownload aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {temMais && (
            <div className="wp__mais">
              <button
                type="button"
                className="btn btn--outline btn--lg"
                onClick={() => setVisiveis((v) => v + POR_PAGINA)}
              >
                Carregar mais ({filtrados.length - visiveis} restantes)
              </button>
            </div>
          )}
        </>
      )}

      {/* ------------------------------------------- Visualizador */}
      {ampliado && (
        <div
          className="wpview"
          role="dialog"
          aria-modal="true"
          aria-label={ampliado.titulo}
          onClick={() => setAmpliado(null)}
        >
          <button
            type="button"
            className="wpview__fechar btn btn--ghost btn--icon"
            onClick={() => setAmpliado(null)}
            autoFocus
          >
            <FaXmark aria-hidden="true" />
            <span className="sr-only">Fechar</span>
          </button>

          {/* Para o clique na imagem não fechar o modal. */}
          <figure className="wpview__figura" onClick={(e) => e.stopPropagation()}>
            <img src={ampliado.url} alt={`Wallpaper ${ampliado.titulo}`} />
            <figcaption>
              <span>{ampliado.titulo}</span>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => baixar(ampliado)}
              >
                <FaDownload aria-hidden="true" /> Baixar
              </button>
            </figcaption>
          </figure>
        </div>
      )}
    </div>
  );
}

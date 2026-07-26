import { useMemo, useState } from 'react';
import { FaChevronLeft, FaChevronRight, FaCircleInfo } from 'react-icons/fa6';
import { LINHA_DO_TEMPO, EPISODIOS, ANALISES } from '../data/story';
import { ICONES } from '../data/story-icons';
import '../styles/story.css';

/**
 * História — linha do tempo, episódios e análises.
 *
 * O componente antigo tinha 39 KB porque carregava todos os dados dentro
 * de si. Agora eles vivem em `src/data/story.js` e este arquivo só cuida
 * de estado e apresentação.
 *
 * Os ícones chegam como string ('FaSkull'). O `Icone` abaixo resolve o
 * nome para o componente correspondente e devolve `null` se o nome não
 * existir — antes um ícone escrito errado quebrava a página inteira.
 */
function Icone({ nome, ...rest }) {
  const Componente = ICONES[nome];
  if (!Componente) return null;
  return <Componente aria-hidden="true" {...rest} />;
}

const ABAS = [
  { id: 'timeline', rotulo: 'Linha do tempo', cor: 'var(--nerv-red)' },
  { id: 'episodios', rotulo: 'Episódios', cor: 'var(--lcl-blue)' },
  { id: 'analises', rotulo: 'Análises', cor: 'var(--nerv-amber)' },
];

export default function Story() {
  const [aba, setAba] = useState('timeline');
  const [episodioId, setEpisodioId] = useState(1);

  const episodio = useMemo(
    () => EPISODIOS.find((e) => e.id === episodioId) ?? EPISODIOS[0],
    [episodioId]
  );

  const indiceEp = EPISODIOS.findIndex((e) => e.id === episodio.id);

  function navegarEpisodio(passo) {
    const proximo = EPISODIOS[(indiceEp + passo + EPISODIOS.length) % EPISODIOS.length];
    setEpisodioId(proximo.id);
  }

  return (
    <div className="story">
      <header className="page-head">
        <p className="term-label term-label--accent">Arquivo classificado · acesso liberado</p>
        <h1 className="page-head__title">
          His<em>tória</em>
        </h1>
        <p className="page-head__sub">
          Cronologia completa, os 26 episódios da série clássica e as leituras
          canônicas do material.
        </p>

        <p className="alert alert--warn story__aviso">
          <FaCircleInfo aria-hidden="true" />
          <span>
            <strong>Spoilers integrais.</strong> Esta página descreve o
            desfecho da série. Se você ainda não assistiu, volte depois.
          </span>
        </p>
      </header>

      {/* Abas com semântica de tablist para leitores de tela. */}
      <div className="story__abas" role="tablist" aria-label="Seções">
        {ABAS.map(({ id, rotulo, cor }) => (
          <button
            key={id}
            role="tab"
            type="button"
            id={`aba-${id}`}
            aria-selected={aba === id}
            aria-controls={`painel-${id}`}
            className={`story__aba ${aba === id ? 'story__aba--on' : ''}`}
            style={{ '--cor': cor }}
            onClick={() => setAba(id)}
          >
            {rotulo}
          </button>
        ))}
      </div>

      {/* ------------------------------------------- LINHA DO TEMPO */}
      {aba === 'timeline' && (
        <section id="painel-timeline" role="tabpanel" aria-labelledby="aba-timeline">
          <ol className="linha" role="list">
            {LINHA_DO_TEMPO.map((evento) => (
              <li key={evento.id} className="linha__item" style={{ '--cor': evento.color }}>
                <div className="linha__marco" aria-hidden="true">
                  <span className="linha__ponto" />
                </div>

                <article className="linha__card panel">
                  <header className="linha__head">
                    <span className="linha__ano">{evento.year}</span>
                    <span className="linha__icone">
                      <Icone nome={evento.icone} />
                    </span>
                  </header>

                  <h2 className="linha__titulo">{evento.title}</h2>
                  <p className="linha__desc">{evento.description}</p>

                  <footer className="linha__rodape">
                    <span className="badge" style={{ '--badge-color': evento.color }}>
                      {evento.episode}
                    </span>
                    <ul className="linha__pessoas" role="list">
                      {evento.characters.map((pessoa) => (
                        <li key={pessoa} className="tag">
                          {pessoa}
                        </li>
                      ))}
                    </ul>
                  </footer>
                </article>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* ------------------------------------------------ EPISÓDIOS */}
      {aba === 'episodios' && (
        <section
          id="painel-episodios"
          role="tabpanel"
          aria-labelledby="aba-episodios"
          className="eps"
        >
          {/* Índice lateral */}
          <nav className="eps__indice" aria-label="Lista de episódios">
            <p className="term-label term-rule">26 episódios</p>

            <ol className="eps__lista" role="list">
              {EPISODIOS.map((ep) => (
                <li key={ep.id}>
                  <button
                    type="button"
                    className={`eps__item ${ep.id === episodio.id ? 'eps__item--on' : ''}`}
                    style={{ '--cor': ep.color }}
                    onClick={() => setEpisodioId(ep.id)}
                    aria-current={ep.id === episodio.id}
                  >
                    <span className="eps__num">{ep.number}</span>
                    <span className="eps__nome">{ep.title}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>

          {/* Detalhe */}
          <article className="ep panel panel--lg" style={{ '--cor': episodio.color }}>
            <header className="ep__head">
              <span className="ep__num">{episodio.number}</span>
              <div>
                <h2 className="ep__titulo">{episodio.title}</h2>
                <p className="ep__jp" lang="ja">
                  {episodio.japaneseTitle}
                </p>
              </div>
              <span className="ep__icone">
                <Icone nome={episodio.icone} />
              </span>
            </header>

            <div className="ep__blocos">
              <section className="ep__bloco">
                <h3 className="term-label term-label--accent">Sinopse</h3>
                <p>{episodio.synopsis}</p>
              </section>

              <section className="ep__bloco">
                <h3 className="term-label term-label--accent">Análise</h3>
                <p>{episodio.detailedAnalysis}</p>
              </section>

              <section className="ep__bloco">
                <h3 className="term-label term-label--accent">Momentos-chave</h3>
                <ul className="ep__momentos" role="list">
                  {episodio.keyMoments.map((momento) => (
                    <li key={momento}>{momento}</li>
                  ))}
                </ul>
              </section>

              <section className="ep__bloco">
                <h3 className="term-label term-label--accent">Temas psicológicos</h3>
                <p>{episodio.psychologicalThemes}</p>
              </section>

              <section className="ep__bloco">
                <h3 className="term-label term-label--accent">Desenvolvimento</h3>
                <p>{episodio.characterDevelopment}</p>
              </section>
            </div>

            <footer className="ep__nav">
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => navegarEpisodio(-1)}
              >
                <FaChevronLeft aria-hidden="true" /> Anterior
              </button>

              <span className="ep__contador">
                {episodio.number} / {EPISODIOS.length}
              </span>

              <button
                type="button"
                className="btn btn--outline"
                onClick={() => navegarEpisodio(1)}
              >
                Próximo <FaChevronRight aria-hidden="true" />
              </button>
            </footer>
          </article>
        </section>
      )}

      {/* -------------------------------------------------- ANÁLISES */}
      {aba === 'analises' && (
        <section id="painel-analises" role="tabpanel" aria-labelledby="aba-analises">
          <ul className="analises" role="list">
            {ANALISES.map((item) => (
              <li key={item.id}>
                <article className="analise panel" style={{ '--cor': item.color }}>
                  <header className="analise__head">
                    <span className="analise__icone">
                      <Icone nome={item.icone} />
                    </span>
                    <div>
                      <h2 className="analise__titulo">{item.title}</h2>
                      <p className="analise__fonte">{item.author}</p>
                    </div>
                  </header>

                  <p className="analise__texto">{item.content}</p>

                  <footer className="analise__rodape">
                    <span className="badge" style={{ '--badge-color': item.color }}>
                      {item.type === 'canon' ? 'Canônico' : 'Interpretação'}
                    </span>
                    <span className="tag">{item.likes}</span>
                    <span className="tag">{item.comments}</span>
                  </footer>
                </article>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

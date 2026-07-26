import { useCallback, useEffect, useRef, useState } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa6';
import { PERSONAGENS } from '../data/characters';
import '../styles/characters-slider.css';

/**
 * Sanfona horizontal de personagens.
 *
 * O componente antigo tinha três problemas sérios:
 *
 *  1. Metade do CSS não se aplicava a nada. O arquivo estilizava
 *     `.slide-number`, `.character-brand`, `.navigation-arrows`,
 *     `.now-showing` e `.sync-button` — classes que o JSX nunca gerava.
 *     Enquanto isso, `.character-number` e `.character-title`, que o JSX
 *     gerava, não tinham estilo nenhum.
 *  2. O listener de teclado era global: as setas do teclado trocavam o
 *     personagem mesmo com a pessoa digitando num campo de texto em outra
 *     parte da página.
 *  3. O auto-rotate no mobile recriava o `setInterval` a cada mudança de
 *     `activeIndex`, então o intervalo real ficava imprevisível.
 */
export default function CharactersSlider() {
  const [ativo, setAtivo] = useState(0);
  const [ehMobile, setEhMobile] = useState(false);
  const containerRef = useRef(null);
  const toqueInicial = useRef(null);

  const proximo = useCallback(() => {
    setAtivo((i) => (i + 1) % PERSONAGENS.length);
  }, []);

  const anterior = useCallback(() => {
    setAtivo((i) => (i === 0 ? PERSONAGENS.length - 1 : i - 1));
  }, []);

  // matchMedia em vez de ler innerWidth num listener de resize: dispara
  // apenas quando cruza o limite, não a cada pixel arrastado.
  useEffect(() => {
    const consulta = window.matchMedia('(max-width: 860px)');
    const aplicar = (e) => setEhMobile(e.matches);

    aplicar(consulta);
    consulta.addEventListener('change', aplicar);
    return () => consulta.removeEventListener('change', aplicar);
  }, []);

  /**
   * Setas do teclado — só quando o foco está DENTRO do slider.
   * O listener global anterior sequestrava as setas do site inteiro.
   */
  useEffect(() => {
    const elemento = containerRef.current;
    if (!elemento) return;

    function aoTeclar(evento) {
      if (evento.key === 'ArrowLeft') {
        evento.preventDefault();
        anterior();
      } else if (evento.key === 'ArrowRight') {
        evento.preventDefault();
        proximo();
      }
    }

    elemento.addEventListener('keydown', aoTeclar);
    return () => elemento.removeEventListener('keydown', aoTeclar);
  }, [anterior, proximo]);

  // Rotação automática no mobile. A dependência é só `ehMobile` — usar o
  // índice aqui reiniciava o timer a cada troca.
  useEffect(() => {
    if (!ehMobile) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timer = setInterval(proximo, 6000);
    return () => clearInterval(timer);
  }, [ehMobile, proximo]);

  function aoIniciarToque(evento) {
    toqueInicial.current = evento.touches[0].clientX;
  }

  function aoTerminarToque(evento) {
    if (toqueInicial.current === null) return;

    const delta = toqueInicial.current - evento.changedTouches[0].clientX;
    if (Math.abs(delta) > 50) {
      if (delta > 0) proximo();
      else anterior();
    }
    toqueInicial.current = null;
  }

  return (
    <section
      className="cslider"
      ref={containerRef}
      onTouchStart={aoIniciarToque}
      onTouchEnd={aoTerminarToque}
      aria-roledescription="carrossel"
      aria-label="Fichas dos personagens"
    >
      <div className="cslider__track">
        {PERSONAGENS.map((p, indice) => {
          const estaAtivo = indice === ativo;

          return (
            <article
              key={p.id}
              className={`cslide ${estaAtivo ? 'cslide--active' : ''}`}
              style={{ '--cor': p.cor, '--imagem': `url(${p.imagem})` }}
              /* No desktop o hover troca; no mobile, o toque. */
              onMouseEnter={() => !ehMobile && setAtivo(indice)}
              onClick={() => setAtivo(indice)}
              aria-current={estaAtivo}
            >
              {/* Botão real por baixo, para funcionar no teclado. Um <div>
                  com onClick é invisível para quem navega por Tab. */}
              <button
                type="button"
                className="cslide__hit"
                onFocus={() => setAtivo(indice)}
                aria-label={`Ver ficha de ${p.nome}`}
              />

              <span className="cslide__numero" aria-hidden="true">
                {p.numero}
              </span>

              <span className="cslide__vertical" aria-hidden="true">
                {p.nome}
              </span>

              <div className="cslide__conteudo">
                <p className="term-label" style={{ color: p.cor }}>
                  Unidade {p.numero}
                </p>

                <h3 className="cslide__nome">{p.nome}</h3>
                <p className="cslide__cargo">{p.cargo}</p>
                <p className="cslide__resumo">{p.resumo}</p>

                <dl className="cslide__fichas">
                  {p.fichas.map(([rotulo, valor]) => (
                    <div className="cslide__ficha" key={rotulo}>
                      <dt>{rotulo}</dt>
                      <dd>{valor}</dd>
                    </div>
                  ))}
                </dl>

                <ul className="cslide__marcadores" role="list">
                  {p.marcadores.map((m) => (
                    <li key={m.texto} className="badge" style={{ '--badge-color': m.cor }}>
                      {m.texto}
                    </li>
                  ))}
                </ul>

                <blockquote className="cslide__citacao">{p.citacao}</blockquote>
              </div>
            </article>
          );
        })}
      </div>

      {/* Controles: aparecem sempre, não só no mobile. No desktop eles
          são a única forma de navegar sem mouse. */}
      <div className="cslider__controles">
        <button type="button" className="btn btn--ghost btn--icon" onClick={anterior}>
          <FaChevronLeft aria-hidden="true" />
          <span className="sr-only">Personagem anterior</span>
        </button>

        <div className="cslider__pontos" role="tablist" aria-label="Selecionar personagem">
          {PERSONAGENS.map((p, indice) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              className={`cslider__ponto ${indice === ativo ? 'is-on' : ''}`}
              style={{ '--cor': p.cor }}
              onClick={() => setAtivo(indice)}
              aria-selected={indice === ativo}
              aria-label={p.nome}
            />
          ))}
        </div>

        <button type="button" className="btn btn--ghost btn--icon" onClick={proximo}>
          <FaChevronRight aria-hidden="true" />
          <span className="sr-only">Próximo personagem</span>
        </button>
      </div>
    </section>
  );
}

import './nerv-logo.css';

/**
 * Marca NERV.
 *
 * O símbolo é SVG (escala sem perda, herda cor via currentColor) e o
 * letreiro é texto HTML de verdade — não <text> dentro do SVG. Isso
 * importa por dois motivos: leitores de tela leem o nome corretamente e,
 * se a fonte Saira Condensed não carregar, o navegador cai para a fonte
 * de fallback em vez de renderizar um letreiro deformado.
 *
 * @param {'full'|'mark'} variant  'mark' = só o símbolo.
 * @param {number} size            Altura do símbolo em px.
 * @param {boolean} showKana       Exibe エヴァンゲリオン sob o letreiro.
 */
export default function NervLogo({
  variant = 'full',
  size = 30,
  showKana = true,
  className = '',
  ...rest
}) {
  return (
    <span className={`nerv-logo ${className}`.trim()} {...rest}>
      <svg
        className="nerv-logo__mark"
        viewBox="0 0 64 72"
        width={(size * 64) / 72}
        height={size}
        aria-hidden="true"
        focusable="false"
      >
        {/*
          Meia-folha de figueira estilizada. Só a metade direita é
          desenhada; o vazio à esquerda é parte da composição, como no
          grafismo do tema.
        */}
        <path
          className="nerv-logo__leaf"
          d="M32 2
             C 32 16, 35.5 25, 47 30
             C 40 31.5, 34.5 36, 33.5 43
             C 42.5 43, 50 48.5, 55 59
             C 42 57.5, 34 61, 32 64
             Z"
        />

        {/* Nervura central / eixo de simetria. */}
        <rect className="nerv-logo__spine" x="30.8" y="2" width="1.6" height="62" />

        {/* Marcações de escala do lado vazio. */}
        <g className="nerv-logo__ticks">
          <rect x="19" y="16" width="8" height="1.3" />
          <rect x="13" y="31" width="14" height="1.3" />
          <rect x="19" y="46" width="8" height="1.3" />
        </g>

        {/* Base: ancora a folha e ecoa o chanfro dos painéis. */}
        <path className="nerv-logo__base" d="M20 67h24l-4 5H24z" />
      </svg>

      {variant === 'full' && (
        <span className="nerv-logo__type">
          <span className="nerv-logo__word">NERV</span>
          {showKana && (
            <span className="nerv-logo__kana" aria-hidden="true">
              エヴァンゲリオン
            </span>
          )}
        </span>
      )}
    </span>
  );
}

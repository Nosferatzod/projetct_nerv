import './nerv-backdrop.css';

/**
 * Fundo do site: SVG procedural fixo atrás de todo o conteúdo.
 *
 * Substitui o `eva-background.mp4` de 73 MB que era baixado em toda
 * página logada. O SVG pesa ~2 KB, não gasta banda do usuário, não
 * esquenta a bateria em celular e escala para qualquer resolução.
 *
 * Camadas, de trás para frente:
 *   1. malha hexagonal (padrão vetorial, repetido pela GPU)
 *   2. anéis octogonais do A.T. Field, pulsando lentamente
 *   3. cruzetas de registro nos cantos
 *   4. brilho radial + vinheta, para o conteúdo ganhar contraste
 *
 * `aria-hidden` porque é puramente decorativo — leitores de tela devem
 * ignorar por completo.
 */
export default function NervBackdrop({ intensity = 'normal' }) {
  return (
    <div className="nerv-backdrop" data-intensity={intensity} aria-hidden="true">
      <svg
        className="nerv-backdrop__svg"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
      >
        <defs>
          {/* Malha hexagonal. Um único tile é repetido pelo motor de
              render, então o custo não cresce com o tamanho da tela. */}
          <pattern
            id="nerv-hex"
            width="56"
            height="97"
            patternUnits="userSpaceOnUse"
            patternTransform="scale(1.1)"
          >
            <path
              d="M28 0 L56 16 L56 48 L28 64 L0 48 L0 16 Z
                 M28 48 L56 64 L56 97 L28 113 L0 97 L0 64 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.7"
            />
          </pattern>

          {/* Grade técnica fina por cima da malha. */}
          <pattern id="nerv-grid" width="80" height="80" patternUnits="userSpaceOnUse">
            <path d="M80 0H0V80" fill="none" stroke="currentColor" strokeWidth="0.5" />
          </pattern>

          {/* Brilho central quente: puxa o olho para o meio da tela. */}
          <radialGradient id="nerv-core" cx="50%" cy="38%" r="62%">
            <stop offset="0%" stopColor="#ff3b1f" stopOpacity="0.14" />
            <stop offset="45%" stopColor="#b8250f" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#0a0a0b" stopOpacity="0" />
          </radialGradient>

          {/* Vinheta: escurece as bordas para o texto respirar. */}
          <radialGradient id="nerv-vignette" cx="50%" cy="45%" r="78%">
            <stop offset="55%" stopColor="#0a0a0b" stopOpacity="0" />
            <stop offset="100%" stopColor="#0a0a0b" stopOpacity="0.92" />
          </radialGradient>
        </defs>

        {/* 1 — malhas */}
        <rect className="nerv-backdrop__hex" width="1440" height="900" fill="url(#nerv-hex)" />
        <rect className="nerv-backdrop__grid" width="1440" height="900" fill="url(#nerv-grid)" />

        {/* 2 — anéis do A.T. Field */}
        <g className="nerv-backdrop__field" fill="none" stroke="#ff3b1f">
          <polygon
            className="nerv-backdrop__ring nerv-backdrop__ring--1"
            points="720,196 866,272 866,424 720,500 574,424 574,272"
            strokeWidth="1.2"
          />
          <polygon
            className="nerv-backdrop__ring nerv-backdrop__ring--2"
            points="720,116 936,232 936,464 720,580 504,464 504,232"
            strokeWidth="0.9"
          />
          <polygon
            className="nerv-backdrop__ring nerv-backdrop__ring--3"
            points="720,26 1026,190 1026,506 720,670 414,506 414,190"
            strokeWidth="0.7"
          />
        </g>

        {/* 3 — cruzetas de registro */}
        <g className="nerv-backdrop__marks" stroke="#ffa51f" strokeWidth="1">
          <path d="M60 60h34M60 60v34" />
          <path d="M1380 60h-34M1380 60v34" />
          <path d="M60 840h34M60 840v-34" />
          <path d="M1380 840h-34M1380 840v-34" />
        </g>

        {/* 4 — iluminação */}
        <rect width="1440" height="900" fill="url(#nerv-core)" />
        <rect width="1440" height="900" fill="url(#nerv-vignette)" />
      </svg>

      {/* Scanlines em CSS puro: mais barato que desenhar no SVG. */}
      <div className="nerv-backdrop__scanlines" />
    </div>
  );
}

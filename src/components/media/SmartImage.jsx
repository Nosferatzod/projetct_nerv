import { useState } from 'react';
import './smart-image.css';

/**
 * Imagem com carregamento preguiçoso, espaço reservado e fallback.
 *
 * Resolve três problemas que a galeria de wallpapers tinha:
 *
 *  1. As 49 imagens (≈65 MB somadas) eram baixadas de uma vez ao abrir a
 *     página. `loading="lazy"` faz o navegador buscar só o que está perto
 *     da viewport.
 *  2. Nenhuma tinha dimensão declarada, então o layout pulava conforme
 *     cada uma chegava (Cumulative Layout Shift). O `aspect-ratio` reserva
 *     a caixa antes da imagem existir.
 *  3. O `onError` apontava para via.placeholder.com — um serviço externo
 *     que hoje responde de forma intermitente. Quando ele cai, a imagem
 *     quebrada vira uma segunda requisição quebrada. O fallback agora é
 *     local, desenhado em CSS.
 */
export default function SmartImage({
  src,
  alt,
  ratio = '16 / 9',
  priority = false,
  className = '',
  sizes,
  ...rest
}) {
  const [estado, setEstado] = useState('carregando');

  return (
    <div
      className={`smartimg smartimg--${estado} ${className}`.trim()}
      style={{ '--ratio': ratio }}
    >
      {estado === 'erro' ? (
        // Sem <img>: renderizar uma tag quebrada dispararia outra
        // requisição fracassada e mostraria o ícone padrão do navegador.
        <div className="smartimg__fallback" role="img" aria-label={alt}>
          <span aria-hidden="true">NO SIGNAL</span>
        </div>
      ) : (
        <img
          className="smartimg__img"
          src={src}
          alt={alt}
          sizes={sizes}
          /* `priority` só para o que está acima da dobra — usar eager em
             tudo anula o ganho do lazy. */
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          onLoad={() => setEstado('pronto')}
          onError={() => setEstado('erro')}
          {...rest}
        />
      )}
    </div>
  );
}

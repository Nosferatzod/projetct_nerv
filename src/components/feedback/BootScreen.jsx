import './boot-screen.css';

/**
 * Tela de espera em tela cheia — usada enquanto a sessão é verificada e
 * como fallback do React.lazy entre rotas.
 *
 * `role="status"` + `aria-live="polite"` fazem o leitor de tela anunciar
 * a mudança sem interromper o que a pessoa está ouvindo.
 */
export default function BootScreen({ label = 'Carregando' }) {
  return (
    <div className="boot" role="status" aria-live="polite">
      <div className="boot__mark" aria-hidden="true">
        <span className="boot__ring" />
        <span className="boot__ring" />
        <span className="boot__ring" />
      </div>
      <p className="boot__label">{label}</p>
      <p className="boot__sub" aria-hidden="true">
        MAGI SYSTEM · MELCHIOR · BALTHASAR · CASPER
      </p>
    </div>
  );
}

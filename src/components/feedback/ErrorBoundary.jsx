import { Component } from 'react';
import './error-boundary.css';

/**
 * Captura erros de renderização em qualquer ponto da árvore.
 *
 * Sem isto, um `undefined.map()` numa página derruba o React inteiro e o
 * usuário fica olhando uma tela branca, sem nenhuma pista do que houve —
 * exatamente o que aconteceria hoje com o Sidebar quebrado, se ele
 * chegasse a ser renderizado.
 *
 * Precisa ser classe: os hooks não têm equivalente a
 * `componentDidCatch` / `getDerivedStateFromError`.
 */
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // Em produção, este é o ponto de envio para Sentry/LogRocket.
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ error: null });
  };

  render() {
    const { error } = this.state;

    if (!error) return this.props.children;

    return (
      <div className="crash" role="alert">
        <div className="crash__panel panel hud-frame">
          <p className="term-label term-label--danger">
            <span className="status-dot" style={{ '--dot': 'var(--nerv-red)' }} />
            Erro crítico · MAGI
          </p>

          <h1 className="crash__title">Falha no sistema</h1>

          <p className="crash__text">
            Alguma coisa quebrou ao montar esta tela. Recarregar costuma
            resolver; se insistir, é bug.
          </p>

          {/* Detalhe técnico só em desenvolvimento: em produção, expor o
              stack ao visitante entrega estrutura interna sem necessidade. */}
          {import.meta.env.DEV && (
            <pre className="crash__stack">{error.message}</pre>
          )}

          <div className="crash__actions">
            <button type="button" className="btn btn--primary" onClick={this.handleReset}>
              Tentar de novo
            </button>
            <a className="btn btn--outline" href="/">
              Voltar ao início
            </a>
          </div>
        </div>
      </div>
    );
  }
}

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import BootError from './components/feedback/BootError';

// Ordem importa: tokens definem as variáveis, base as consome, components
// monta em cima das duas. Invertendo, as variáveis chegariam vazias.
import './styles/base.css';
import './styles/components.css';

const root = createRoot(document.getElementById('root'));

/**
 * <App> entra por import dinâmico de propósito.
 *
 * Com import estático, um erro na avaliação de qualquer módulo da árvore de
 * <App> — o caso real: `firebase.js` abortando por falta das variáveis de
 * ambiente no build — escapa para o console e a página fica presa na tela de
 * boot, sem nenhuma pista para quem está olhando o site. O <ErrorBoundary>
 * não alcança esse erro porque ele acontece antes de o React montar.
 *
 * Dinâmico, o erro vira uma promise rejeitada, que dá para capturar e
 * transformar numa tela explicando o que houve.
 */
import('./App')
  .then(({ default: App }) => {
    root.render(
      <StrictMode>
        <App />
      </StrictMode>
    );
  })
  .catch((error) => {
    console.error('[boot] falha ao carregar a aplicação:', error);
    root.render(<BootError error={error} />);
  });

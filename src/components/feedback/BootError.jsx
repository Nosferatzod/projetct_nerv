import '../../styles/boot-error.css';

/**
 * Tela de falha de inicialização.
 *
 * O <ErrorBoundary> só captura erros lançados DURANTE a renderização. Se o
 * `firebase.js` aborta na avaliação do módulo — que é o que acontece quando
 * as variáveis de ambiente não chegaram no build — a quebra ocorre antes do
 * React montar qualquer coisa, e o usuário fica olhando uma tela travada com
 * o motivo escondido no console.
 *
 * O `main.jsx` importa <App> dinamicamente para tornar esse erro capturável,
 * e este componente coloca o motivo na tela.
 */
export default function BootError({ error }) {
  const ehConfig = /Configuração do Firebase incompleta/i.test(error?.message ?? '');

  return (
    <div className="boot-erro">
      <div className="boot-erro__caixa">
        <p className="boot-erro__tag">Falha na inicialização</p>

        <h1 className="boot-erro__titulo">
          {ehConfig ? 'Configuração ausente' : 'O sistema não iniciou'}
        </h1>

        <pre className="boot-erro__msg">{error?.message ?? String(error)}</pre>

        {ehConfig && (
          <div className="boot-erro__ajuda">
            <p>
              As variáveis <code>VITE_FIREBASE_*</code> não estavam presentes no
              momento do build. O Vite embute esses valores no bundle durante a
              compilação — defini-las depois não altera um build já publicado.
            </p>
            <ol>
              <li>
                <strong>Local:</strong> copie <code>.env.example</code> para{' '}
                <code>.env</code>, preencha e reinicie o <code>npm run dev</code>.
              </li>
              <li>
                <strong>Vercel:</strong> Settings → Environment Variables →
                adicione as seis chaves → <strong>Redeploy sem cache</strong>.
              </li>
              <li>
                <strong>Firebase:</strong> Authentication → Settings → Authorized
                domains → adicione o domínio do site.
              </li>
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}

import { Link, useLocation } from 'react-router-dom';
import { FaHouse, FaArrowLeft } from 'react-icons/fa6';
import '../styles/notfound.css';

/**
 * 404.
 *
 * A versão anterior não tinha rota curinga: qualquer URL errada renderizava
 * uma tela em branco, sem nem o menu para a pessoa se recuperar. Esta rota
 * fica DENTRO do Layout, então a navegação continua disponível.
 */
export default function NotFound() {
  const { pathname } = useLocation();

  return (
    <div className="nf">
      <div className="nf__caixa panel panel--lg hud-frame scanlines">
        <p className="term-label term-label--danger">
          <span className="status-dot" style={{ '--dot': 'var(--nerv-red)' }} />
          Erro 404 · registro não localizado
        </p>

        <p className="nf__codigo" aria-hidden="true">
          404
        </p>

        <h1 className="nf__titulo">Setor não encontrado</h1>

        <p className="nf__texto">
          O endereço <code className="nf__rota">{pathname}</code> não existe
          neste arquivo. Pode ter sido movido, ou o link está errado.
        </p>

        <div className="nf__acoes">
          <Link to="/" className="btn btn--primary">
            <FaHouse aria-hidden="true" /> Ir para o início
          </Link>

          <button type="button" className="btn btn--outline" onClick={() => history.back()}>
            <FaArrowLeft aria-hidden="true" /> Voltar
          </button>
        </div>
      </div>
    </div>
  );
}

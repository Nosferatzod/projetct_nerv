import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import BootScreen from '../feedback/BootScreen';

/**
 * Portão das rotas privadas.
 *
 * Três estados, e os três importam:
 *
 *  - `loading`: o Firebase ainda está restaurando a sessão do disco.
 *    Redirecionar aqui seria um bug visível — quem já está logado seria
 *    chutado para /login por uma fração de segundo a cada F5.
 *  - sem usuário: manda para /login guardando de onde a pessoa veio, para
 *    devolvê-la ao destino original depois do login.
 *  - autenticado: renderiza a rota.
 *
 * Isto é proteção de NAVEGAÇÃO (experiência), não de dados. Quem protege
 * os dados são as regras do Firestore — qualquer um pode chamar a API
 * direto, sem passar pela interface.
 */
export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <BootScreen label="Verificando credenciais" />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

/**
 * Inverso do anterior: impede que alguém já autenticado veja as telas de
 * login e cadastro. Sem isso, o botão "voltar" do navegador devolve a
 * pessoa logada para o formulário de login.
 */
export function PublicOnlyRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <BootScreen label="Verificando credenciais" />;
  }

  if (isAuthenticated) {
    const destino = location.state?.from?.pathname ?? '/';
    return <Navigate to={destino} replace />;
  }

  return children;
}

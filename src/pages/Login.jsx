import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FaEye, FaEyeSlash, FaTriangleExclamation, FaCircleCheck } from 'react-icons/fa6';
import { useAuth } from '../contexts/AuthContext';
import NervLogo from '../components/brand/NervLogo';
import NervBackdrop from '../components/brand/NervBackdrop';
import { validarEmail, podeEnviar } from '../lib/validation';
import '../styles/auth.css';

export default function Login() {
  const [form, setForm] = useState({ email: '', senha: '' });
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [aviso, setAviso] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const { login, resetPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Para onde a pessoa estava indo antes de ser barrada pelo ProtectedRoute.
  const destino = location.state?.from?.pathname ?? '/';

  function aoDigitar(evento) {
    const { name, value } = evento.target;
    setForm((atual) => ({ ...atual, [name]: value }));

    // Limpa o erro do campo assim que a pessoa começa a corrigi-lo. Manter
    // a mensagem enquanto ela digita é ruído.
    if (erros[name]) setErros((atual) => ({ ...atual, [name]: null }));
    if (erroGeral) setErroGeral('');
  }

  async function aoEnviar(evento) {
    evento.preventDefault();
    setErroGeral('');
    setAviso('');

    const validacao = {};
    const erroEmail = validarEmail(form.email);
    if (erroEmail) validacao.email = erroEmail;
    if (!form.senha) validacao.senha = 'Informe a senha.';

    if (Object.keys(validacao).length > 0) {
      setErros(validacao);
      return;
    }

    const limite = podeEnviar('login', 2000);
    if (!limite.ok) {
      setErroGeral(limite.erro);
      return;
    }

    setEnviando(true);
    try {
      await login(form.email, form.senha);
      navigate(destino, { replace: true });
    } catch (error) {
      // A mensagem já vem traduzida do AuthContext.
      setErroGeral(error.message);
    } finally {
      setEnviando(false);
    }
  }

  async function recuperarSenha() {
    const erroEmail = validarEmail(form.email);
    if (erroEmail) {
      setErros({ email: 'Preencha o e-mail para receber o link de recuperação.' });
      return;
    }

    try {
      await resetPassword(form.email);
      setErroGeral('');
      setAviso('Link de recuperação enviado. Confira sua caixa de entrada e o spam.');
    } catch (error) {
      setErroGeral(error.message);
    }
  }

  return (
    <div className="auth">
      <NervBackdrop intensity="bold" />

      <main className="auth__panel panel panel--lg hud-frame scanlines">
        <header className="auth__head">
          <NervLogo size={40} />
          <p className="term-label term-label--accent">
            <span className="status-dot" style={{ '--dot': 'var(--nerv-amber)' }} />
            Terminal de acesso · MAGI-01
          </p>
        </header>

        <h1 className="auth__title">Identificação</h1>
        <p className="auth__sub">Autentique-se para acessar o arquivo.</p>

        {/* aria-live: o leitor de tela anuncia o erro assim que ele
            aparece, sem precisar que a pessoa vá procurar. */}
        <div aria-live="polite">
          {erroGeral && (
            <p className="alert alert--error">
              <FaTriangleExclamation aria-hidden="true" />
              <span>{erroGeral}</span>
            </p>
          )}
          {aviso && (
            <p className="alert alert--success">
              <FaCircleCheck aria-hidden="true" />
              <span>{aviso}</span>
            </p>
          )}
        </div>

        <form className="auth__form" onSubmit={aoEnviar} noValidate>
          <div className="field">
            <label className="field__label" htmlFor="email">
              E-mail
            </label>
            <input
              id="email"
              name="email"
              type="email"
              className="input"
              value={form.email}
              onChange={aoDigitar}
              placeholder="piloto@nerv.jp"
              autoComplete="email"
              /* Aponta para a mensagem de erro para o leitor de tela ler as
                 duas coisas juntas. */
              aria-invalid={Boolean(erros.email)}
              aria-describedby={erros.email ? 'erro-email' : undefined}
              disabled={enviando}
              required
            />
            {erros.email && (
              <span id="erro-email" className="field__hint field__hint--erro">
                {erros.email}
              </span>
            )}
          </div>

          <div className="field">
            <label className="field__label" htmlFor="senha">
              Senha
            </label>
            <div className="auth__senha">
              <input
                id="senha"
                name="senha"
                type={mostrarSenha ? 'text' : 'password'}
                className="input"
                value={form.senha}
                onChange={aoDigitar}
                placeholder="••••••••"
                autoComplete="current-password"
                aria-invalid={Boolean(erros.senha)}
                aria-describedby={erros.senha ? 'erro-senha' : undefined}
                disabled={enviando}
                required
              />
              <button
                type="button"
                className="auth__olho"
                onClick={() => setMostrarSenha((v) => !v)}
                aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
              >
                {mostrarSenha ? <FaEyeSlash aria-hidden="true" /> : <FaEye aria-hidden="true" />}
              </button>
            </div>
            {erros.senha && (
              <span id="erro-senha" className="field__hint field__hint--erro">
                {erros.senha}
              </span>
            )}
          </div>

          <button
            type="button"
            className="auth__esqueci"
            onClick={recuperarSenha}
            disabled={enviando}
          >
            Esqueci minha senha
          </button>

          <button type="submit" className="btn btn--primary btn--block btn--lg" disabled={enviando}>
            {enviando ? 'Sincronizando…' : 'Entrar'}
          </button>
        </form>

        <footer className="auth__foot">
          <span>Ainda não tem registro?</span>
          <Link to="/register">Criar conta</Link>
        </footer>
      </main>
    </div>
  );
}

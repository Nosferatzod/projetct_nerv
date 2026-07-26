import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaEye, FaEyeSlash, FaTriangleExclamation } from 'react-icons/fa6';
import { useAuth } from '../contexts/AuthContext';
import NervLogo from '../components/brand/NervLogo';
import NervBackdrop from '../components/brand/NervBackdrop';
import {
  validarEmail,
  validarSenha,
  validarUsername,
  forcaSenha,
  podeEnviar,
} from '../lib/validation';
import '../styles/auth.css';

const UNIDADES = [
  { valor: 'Shinji', rotulo: 'Shinji Ikari — EVA-01' },
  { valor: 'Rei', rotulo: 'Rei Ayanami — EVA-00' },
  { valor: 'Asuka', rotulo: 'Asuka Langley — EVA-02' },
  { valor: 'Misato', rotulo: 'Misato Katsuragi — Operações' },
  { valor: 'Kaworu', rotulo: 'Kaworu Nagisa — Tabris' },
  { valor: 'Mari', rotulo: 'Mari Illustrious — EVA-08' },
];

const ROTULOS_FORCA = ['Muito fraca', 'Fraca', 'Razoável', 'Boa', 'Forte'];

export default function Register() {
  const [form, setForm] = useState({
    username: '',
    email: '',
    senha: '',
    confirmacao: '',
    unidade: 'Shinji',
  });
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const forca = useMemo(() => forcaSenha(form.senha), [form.senha]);

  function aoDigitar(evento) {
    const { name, value } = evento.target;
    setForm((atual) => ({ ...atual, [name]: value }));
    if (erros[name]) setErros((atual) => ({ ...atual, [name]: null }));
    if (erroGeral) setErroGeral('');
  }

  async function aoEnviar(evento) {
    evento.preventDefault();
    setErroGeral('');

    const validacao = {};
    const eUser = validarUsername(form.username);
    const eEmail = validarEmail(form.email);
    const eSenha = validarSenha(form.senha);

    if (eUser) validacao.username = eUser;
    if (eEmail) validacao.email = eEmail;
    if (eSenha) validacao.senha = eSenha;
    if (form.senha !== form.confirmacao) {
      validacao.confirmacao = 'As senhas não são iguais.';
    }

    if (Object.keys(validacao).length > 0) {
      setErros(validacao);
      return;
    }

    const limite = podeEnviar('register', 3000);
    if (!limite.ok) {
      setErroGeral(limite.erro);
      return;
    }

    setEnviando(true);
    try {
      await register({
        username: form.username,
        email: form.email,
        password: form.senha,
        favoriteCharacter: form.unidade,
      });
      navigate('/', { replace: true });
    } catch (error) {
      setErroGeral(error.message);
    } finally {
      setEnviando(false);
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
            Registro de piloto
          </p>
        </header>

        <h1 className="auth__title">Novo registro</h1>
        <p className="auth__sub">Preencha os dados para abrir seu dossiê.</p>

        <div aria-live="polite">
          {erroGeral && (
            <p className="alert alert--error">
              <FaTriangleExclamation aria-hidden="true" />
              <span>{erroGeral}</span>
            </p>
          )}
        </div>

        <form className="auth__form" onSubmit={aoEnviar} noValidate>
          <div className="field">
            <label className="field__label" htmlFor="username">
              Nome de piloto
            </label>
            <input
              id="username"
              name="username"
              type="text"
              className="input"
              value={form.username}
              onChange={aoDigitar}
              placeholder="Shinji Ikari"
              autoComplete="nickname"
              maxLength={32}
              aria-invalid={Boolean(erros.username)}
              aria-describedby={erros.username ? 'erro-username' : undefined}
              disabled={enviando}
              required
            />
            {erros.username && (
              <span id="erro-username" className="field__hint field__hint--erro">
                {erros.username}
              </span>
            )}
          </div>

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
            <label className="field__label" htmlFor="unidade">
              Unidade designada
            </label>
            <select
              id="unidade"
              name="unidade"
              className="input"
              value={form.unidade}
              onChange={aoDigitar}
              disabled={enviando}
            >
              {UNIDADES.map(({ valor, rotulo }) => (
                <option key={valor} value={valor}>
                  {rotulo}
                </option>
              ))}
            </select>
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
                placeholder="mínimo 8 caracteres"
                autoComplete="new-password"
                aria-invalid={Boolean(erros.senha)}
                aria-describedby="forca-senha erro-senha"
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

            {/* Medidor de força: comunica por barra E por texto, nunca só
                pela cor da barra. */}
            {form.senha && (
              <div className="auth__forca" id="forca-senha">
                <div className="auth__forca-barras" aria-hidden="true">
                  {[0, 1, 2, 3].map((i) => (
                    <span key={i} className={i < forca ? 'is-on' : ''} data-nivel={forca} />
                  ))}
                </div>
                <span className="field__hint">Força: {ROTULOS_FORCA[forca]}</span>
              </div>
            )}

            {erros.senha && (
              <span id="erro-senha" className="field__hint field__hint--erro">
                {erros.senha}
              </span>
            )}
          </div>

          <div className="field">
            <label className="field__label" htmlFor="confirmacao">
              Confirmar senha
            </label>
            <input
              id="confirmacao"
              name="confirmacao"
              type={mostrarSenha ? 'text' : 'password'}
              className="input"
              value={form.confirmacao}
              onChange={aoDigitar}
              placeholder="repita a senha"
              autoComplete="new-password"
              aria-invalid={Boolean(erros.confirmacao)}
              aria-describedby={erros.confirmacao ? 'erro-confirmacao' : undefined}
              disabled={enviando}
              required
            />
            {erros.confirmacao && (
              <span id="erro-confirmacao" className="field__hint field__hint--erro">
                {erros.confirmacao}
              </span>
            )}
          </div>

          <button type="submit" className="btn btn--primary btn--block btn--lg" disabled={enviando}>
            {enviando ? 'Registrando…' : 'Criar conta'}
          </button>
        </form>

        <footer className="auth__foot">
          <span>Já possui registro?</span>
          <Link to="/login">Entrar</Link>
        </footer>
      </main>
    </div>
  );
}

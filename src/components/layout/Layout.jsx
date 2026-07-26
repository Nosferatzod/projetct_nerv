import { useCallback, useEffect, useRef, useState } from 'react';
import { Outlet, NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  FaHouse,
  FaImages,
  FaClockRotateLeft,
  FaFilm,
  FaComments,
  FaEnvelope,
  FaRightFromBracket,
  FaUser,
  FaBars,
  FaXmark,
} from 'react-icons/fa6';
import { useAuth } from '../../contexts/AuthContext';
import NervLogo from '../brand/NervLogo';
import NervBackdrop from '../brand/NervBackdrop';
import './layout.css';

const NAVEGACAO = [
  { rota: '/', rotulo: 'Início', icone: FaHouse, exata: true },
  { rota: '/wallpapers', rotulo: 'Wallpapers', icone: FaImages },
  { rota: '/story', rotulo: 'História', icone: FaClockRotateLeft },
  { rota: '/edits', rotulo: 'Edits', icone: FaFilm },
  { rota: '/community', rotulo: 'Comunidade', icone: FaComments },
  { rota: '/contact', rotulo: 'Contato', icone: FaEnvelope },
];

/** Telas em que o fundo precisa ficar discreto para não brigar com o texto. */
const TELAS_DENSAS = ['/story', '/community'];

export default function Layout() {
  const [menuAberto, setMenuAberto] = useState(false);
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const botaoMenuRef = useRef(null);

  const nome = profile?.username || user?.displayName || 'Piloto';
  const inicial = nome.charAt(0).toUpperCase();

  const fecharMenu = useCallback(() => setMenuAberto(false), []);

  // Escape fecha o menu e devolve o foco ao botão que o abriu — sem isso
  // quem navega por teclado fica perdido no fim do documento.
  useEffect(() => {
    if (!menuAberto) return;

    function aoTeclar(evento) {
      if (evento.key === 'Escape') {
        setMenuAberto(false);
        botaoMenuRef.current?.focus();
      }
    }

    // Trava o scroll do fundo enquanto o painel está aberto.
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', aoTeclar);

    return () => {
      document.body.style.overflow = overflowAnterior;
      document.removeEventListener('keydown', aoTeclar);
    };
  }, [menuAberto]);

  async function sair() {
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('[layout] falha ao sair:', error);
    }
  }

  const intensidadeFundo = TELAS_DENSAS.includes(pathname) ? 'subtle' : 'normal';

  return (
    <div className="shell-app">
      <NervBackdrop intensity={intensidadeFundo} />

      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>

      <header className="topbar">
        <div className="topbar__inner shell">
          <Link to="/" className="topbar__brand" aria-label="NERV — página inicial">
            <NervLogo size={30} />
          </Link>

          {/* Navegação em telas largas. NavLink marca a rota ativa sozinho,
              o que antes era feito na mão (e não era feito). */}
          <nav className="topbar__nav" aria-label="Navegação principal">
            {NAVEGACAO.map(({ rota, rotulo, icone: Icone, exata }) => (
              <NavLink
                key={rota}
                to={rota}
                end={exata}
                className={({ isActive }) =>
                  `navlink ${isActive ? 'navlink--active' : ''}`.trim()
                }
              >
                <Icone aria-hidden="true" />
                <span>{rotulo}</span>
              </NavLink>
            ))}
          </nav>

          <div className="topbar__user">
            <Link to="/profile" className="userchip">
              <span className="avatar avatar--sm" aria-hidden="true">
                {inicial}
              </span>
              <span className="userchip__name">{nome}</span>
            </Link>

            <button
              type="button"
              className="btn btn--ghost btn--icon"
              onClick={sair}
              title="Sair da conta"
            >
              <FaRightFromBracket aria-hidden="true" />
              <span className="sr-only">Sair da conta</span>
            </button>

            <button
              ref={botaoMenuRef}
              type="button"
              className="btn btn--ghost btn--icon topbar__burger"
              onClick={() => setMenuAberto((v) => !v)}
              aria-expanded={menuAberto}
              aria-controls="menu-mobile"
            >
              {menuAberto ? <FaXmark aria-hidden="true" /> : <FaBars aria-hidden="true" />}
              <span className="sr-only">{menuAberto ? 'Fechar menu' : 'Abrir menu'}</span>
            </button>
          </div>
        </div>

        {/* Faixa de status decorativa que separa o header do conteúdo. */}
        <div className="topbar__strip" aria-hidden="true">
          <span className="status-dot" />
          <span>MAGI SYSTEM · ONLINE</span>
          <span className="topbar__strip-fill" />
          <span className="topbar__strip-jp">特務機関ネルフ</span>
        </div>
      </header>

      {/* Painel mobile */}
      <div
        id="menu-mobile"
        className={`drawer ${menuAberto ? 'drawer--open' : ''}`}
        hidden={!menuAberto}
      >
        {/* O menu fecha no próprio clique do link. Antes isso era um
            useEffect reagindo a `pathname`, o que provocava uma renderização
            em cascata a cada navegação — fechar aqui é direto e mais barato. */}
        <nav className="drawer__nav" aria-label="Navegação mobile">
          {NAVEGACAO.map(({ rota, rotulo, icone: Icone, exata }) => (
            <NavLink
              key={rota}
              to={rota}
              end={exata}
              onClick={fecharMenu}
              className={({ isActive }) =>
                `drawer__link ${isActive ? 'drawer__link--active' : ''}`.trim()
              }
            >
              <Icone aria-hidden="true" />
              <span>{rotulo}</span>
            </NavLink>
          ))}

          <NavLink to="/profile" className="drawer__link" onClick={fecharMenu}>
            <FaUser aria-hidden="true" />
            <span>Meu perfil</span>
          </NavLink>
        </nav>
      </div>

      {/* Fundo clicável que fecha o painel. */}
      {menuAberto && (
        <button
          type="button"
          className="drawer__scrim"
          onClick={() => setMenuAberto(false)}
          tabIndex={-1}
          aria-hidden="true"
        />
      )}

      <main id="conteudo" className="shell-app__main">
        <Outlet />
      </main>

      <footer className="footer">
        <div className="footer__inner shell">
          <div className="footer__brand">
            <NervLogo size={26} showKana={false} />
            <p className="footer__tagline">
              God&apos;s in his heaven, all&apos;s right with the world.
            </p>
          </div>

          <nav className="footer__links" aria-label="Rodapé">
            {NAVEGACAO.map(({ rota, rotulo }) => (
              <Link key={rota} to={rota}>
                {rotulo}
              </Link>
            ))}
          </nav>

          <p className="footer__legal">
            Projeto de fã, sem fins lucrativos. Neon Genesis Evangelion é
            propriedade da Khara e da GAINAX. Todo o material referenciado
            pertence aos seus respectivos detentores.
          </p>
        </div>
      </footer>
    </div>
  );
}

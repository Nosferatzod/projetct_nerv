import React, { useState } from 'react';
import { FaUser, FaSignOutAlt, FaHome, FaImages, FaHistory, FaVideo, FaComments, FaEnvelope } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../../services/firebase';

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  
  const user = JSON.parse(localStorage.getItem('user')) || {};

  const handleLogout = async () => {
    try {
      await signOut(auth);
      localStorage.removeItem('user');
      navigate('/login');
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    }
  };

  const menuItems = [
    { icon: <FaHome />, label: 'Início', path: '/' },
    { icon: <FaImages />, label: 'Wallpapers', path: '/wallpapers' },
    { icon: <FaHistory />, label: 'Linha do Tempo', path: '/story' },
    { icon: <FaVideo />, label: 'Edits', path: '/edits' },
    { icon: <FaComments />, label: 'Posts', path: '/community' },
    { icon: <FaEnvelope />, label: 'Contato', path: '/contact' },
  ];

  return (
    <header className="header">
      <div className="header-container">
        {/* Logo */}
        <Link to="/" className="logo">
          <span className="logo-icon">
            <span className="japanese-text">エ</span>
          </span>
          <span className="logo-text">
            <span className="text-gradient">Evangelion</span>
            <span className="logo-sub">コミュニティ</span>
          </span>
        </Link>

        {/* Menu Desktop */}
        <nav className="desktop-nav">
          {menuItems.map((item, index) => (
            <Link 
              key={index} 
              to={item.path} 
              className="nav-link"
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Perfil do Usuário */}
        <div className="user-section">
          <div className="user-menu">
            <Link to="/profile" className="user-link">
              <div className="user-avatar">
                {user.displayName ? user.displayName.charAt(0).toUpperCase() : 'P'}
              </div>
              <span className="user-name">{user.displayName || 'Piloto'}</span>
            </Link>
            
            <div className="dropdown-menu">
              <Link to="/profile" className="dropdown-item">
                <FaUser /> Meu Perfil
              </Link>
              <button onClick={handleLogout} className="dropdown-item">
                <FaSignOutAlt /> Sair
              </button>
            </div>
          </div>

          {/* Menu Mobile Toggle */}
          <button 
            className="mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <div className={`hamburger ${mobileMenuOpen ? 'active' : ''}`}>
              <span></span>
              <span></span>
              <span></span>
            </div>
          </button>
        </div>
      </div>

      {/* Menu Mobile */}
      {mobileMenuOpen && (
        <nav className="mobile-nav">
          {menuItems.map((item, index) => (
            <Link 
              key={index} 
              to={item.path} 
              className="mobile-nav-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
};

export default Header;
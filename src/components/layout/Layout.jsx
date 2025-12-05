import React, { useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { FaHome, FaImages, FaHistory, FaVideo, FaComments, FaUser, FaSignOutAlt, FaBars } from 'react-icons/fa';
import { signOut } from 'firebase/auth';
import { auth } from '../../services/firebase';
import VideoBackground from '../VideoBackground';

const Layout = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user')) || {};

  const handleLogout = async () => {
    try {
      await signOut(auth);
      localStorage.removeItem('user');
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const menuItems = [
    { icon: <FaHome />, label: 'Início', path: '/' },
    { icon: <FaImages />, label: 'Wallpapers', path: '/wallpapers' },
    { icon: <FaHistory />, label: 'História', path: '/story' },
    { icon: <FaVideo />, label: 'Edits', path: '/edits' },
    { icon: <FaComments />, label: 'Posts', path: '/community' },
  ];

  return (
    <div className="app-container">
      <VideoBackground type="eva" />
      
      <header className="header">
        <div className="header-container">
          <button 
            className="menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <FaBars />
          </button>
          <Link to="/" className="logo" onClick={() => setMenuOpen(false)}>
            <span className="logo-text">エヴァ</span>
          </Link>

          <nav className={`nav-links ${menuOpen ? 'active' : ''}`}>
            {menuItems.map((item, index) => (
              <Link 
                key={index}
                to={item.path}
                className="nav-link"
                onClick={() => setMenuOpen(false)}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>

          <div className="user-section">
            <Link to="/profile" className="nav-link">
              <div className="user-avatar">
                {user.displayName?.charAt(0).toUpperCase() || 'P'}
              </div>
              <span>{user.displayName || 'Piloto'}</span>
            </Link>
            <button 
              className="btn" 
              onClick={handleLogout}
              style={{ padding: '8px 16px', fontSize: '14px' }}
            >
              <FaSignOutAlt />
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
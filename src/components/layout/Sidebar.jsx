import React, { useState } from 'react';
import { FaPlus, FaFire, FaUsers } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const Sidebar = () => {

  return (
    <aside className="sidebar">
      <div className="sidebar-section create-post">
        <button className="create-post-btn eva-btn">
          <FaPlus /> Nova Teoria
        </button>
        <p className="create-post-help">
          Compartilhe sua análise ou teoria sobre Evangelion
        </p>
      </div>

      <div className="sidebar-section active-theories">
        <h3 className="sidebar-title">
          <FaFire /> Posts
        </h3>
        <div className="theories-list">
          {activeTheories.map(theory => (
            <div 
              key={theory.id} 
              className={`theory-item ${activeTheory === theory.id ? 'active' : ''}`}
              onClick={() => setActiveTheory(theory.id)}
            >
              <div className="theory-content">
                <h4>{theory.title}</h4>
                <div className="theory-meta">
                  <span className="author">por {theory.author}</span>
                  <span className="replies">{theory.replies} respostas</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="sidebar-section community-stats">
        <h3 className="sidebar-title">
          <FaUsers /> Comunidade
        </h3>
        <div className="stats-grid">
          <div className="stat-item">
            <div className="stat-value">1.2K</div>
            <div className="stat-label">Membros</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">456</div>
            <div className="stat-label">Teorias</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">2.3K</div>
            <div className="stat-label">Comentários</div>
          </div>
        </div>
      </div>

      <div className="sidebar-section quick-links">
        <h3 className="sidebar-title">Links Úteis</h3>
        <div className="links-list">
          <Link to="/guide" className="quick-link">Guia para Novatos</Link>
          <Link to="/episodes" className="quick-link">Episódios</Link>
          <Link to="/characters" className="quick-link">Personagens</Link>
          <Link to="/resources" className="quick-link">Recursos</Link>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
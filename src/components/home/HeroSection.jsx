import React from 'react';
import { FaPlay, FaArrowRight } from 'react-icons/fa';

const HeroSection = () => {
  return (
    <section className="hero-section">
      <div className="hero-content">
        <div className="hero-text">
          <h1>
            BEM-VINDO AO <span className="eva-red">QUARTEL-GENERAL</span>
          </h1>
          <h2 className="eva-glow">NERV COMMUNITY</h2>
          <p className="hero-subtitle">
            A maior comunidade de fãs de Neon Genesis Evangelion. 
            Compartilhe análises, wallpapers, edits e conecte-se com outros pilotos.
          </p>
          <div className="hero-buttons">
            <button className="eva-btn hero-btn">
              <FaPlay /> EXPLORAR
            </button>
            <button className="eva-btn-outline hero-btn">
              COMO FUNCIONA <FaArrowRight />
            </button>
          </div>
        </div>
        
        <div className="hero-image">
          <div className="eva-unit">
            <div className="unit-number">01</div>
            <div className="unit-glow"></div>
          </div>
        </div>
      </div>
      
      <div className="hero-stats">
        <div className="stat-item">
          <div className="stat-number">2.5K+</div>
          <div className="stat-label">Pilotos Ativos</div>
        </div>
        <div className="stat-item">
          <div className="stat-number">10K+</div>
          <div className="stat-label">Wallpapers</div>
        </div>
        <div className="stat-item">
          <div className="stat-number">5K+</div>
          <div className="stat-label">Posts</div>
        </div>
        <div className="stat-item">
          <div className="stat-number">24/7</div>
          <div className="stat-label">Comunidade</div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
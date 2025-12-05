import React, { useState, useEffect, useRef } from 'react';
import '../styles/characters-slider.css';

const CharactersSlider = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const sliderRef = useRef(null);
  const hoverTimeoutRef = useRef(null);
  
  const characters = [
    {
      id: 1,
      number: '01',
      name: 'Shinji Ikari',
      title: 'Piloto do EVA-01',
      subtitle: 'O Terceiro Filho - Sincronização Máxima',
      color: '#ff1744',
      image: 'https://i.pinimg.com/1200x/63/ee/fe/63eefe1c290280bb3b4c102f745fe32a.jpg',
      specs: [
        { label: 'EVA:', value: 'Unidade-01 Test Type' },
        { label: 'Idade:', value: '14 anos' },
        { label: 'Sincronização:', value: '0-400% (Variável)' },
        { label: 'Arma Primária:', value: 'Progressive Knife' }
      ],
      badges: [
        { text: 'Primeiro Sincronizado', color: '#ff1744' },
        { text: 'Combatente Relutante', color: '#4a148c' },
        { text: 'A.T. Field Master', color: '#00e5ff' }
      ],
      quote: '"Não correrei mais. Não fugirei!"',
      seiyuu: 'Megumi Ogata'
    },
    {
      id: 2,
      number: '02',
      name: 'Rei Ayanami',
      title: 'Piloto do EVA-00',
      subtitle: 'A Primeira Filha',
      color: '#00e5ff',
      image: 'https://i.pinimg.com/736x/8d/b3/10/8db310ef242652744461295bcb888704.jpg',
      specs: [
        { label: 'EVA:', value: 'Unidade-00 Prototype' },
        { label: 'Idade:', value: '14 anos (aparente)' },
        { label: 'Sincronização:', value: 'Estável 45-50%' },
        { label: 'Arma Primária:', value: 'Pallet Rifle' }
      ],
      badges: [
        { text: 'Clone LCL', color: '#00bcd4' },
        { text: 'Emoções Suprimidas', color: '#4a148c' },
        { text: 'Conexão Divina', color: '#9c27b0' }
      ],
      quote: '"Eu sou eu. Este objeto é o meu corpo."',
      seiyuu: 'Megumi Hayashibara'
    },
    {
      id: 3,
      number: '03',
      name: 'Asuka Langley',
      title: 'Piloto do EVA-02',
      subtitle: 'A Segunda Filha - Orgulho Vermelho',
      color: '#ff6b6b',
      image: 'https://i.pinimg.com/736x/ca/a1/cb/caa1cb77737735715b0592a7152df16d.jpg',
      specs: [
        { label: 'EVA:', value: 'Unidade-02 Production Model' },
        { label: 'Idade:', value: '14 anos' },
        { label: 'Sincronização:', value: '30-89% (Recorde)' },
        { label: 'Arma Primária:', value: 'Sonic Glaive' }
      ],
      badges: [
        { text: 'Sincronização Recorde', color: '#ff4081' },
        { text: 'Bacharel aos 14', color: '#f44336' },
        { text: 'Combate Ágil', color: '#ff9800' }
      ],
      quote: '"Antes de falar comigo, morra!"',
      seiyuu: 'Yuko Miyamura'
    },
    {
      id: 4,
      number: '04',
      name: 'Misato Katsuragi',
      title: 'Comandante da NERV',
      subtitle: 'Estrategista Tática - Segundo Impacto',
      color: '#9c27b0',
      image: 'https://i.pinimg.com/736x/13/12/27/1312273c0f643811ad6cbe3669fa2700.jpg',
      specs: [
        { label: 'Posição:', value: 'Capitão da Seção de Operações' },
        { label: 'Idade:', value: '29 anos' },
        { label: 'Patente:', value: 'Major' },
        { label: 'Especialidade:', value: 'Estratégia Militar' }
      ],
      badges: [
        { text: 'Sobrevivente', color: '#673ab7' },
        { text: 'Estrategista', color: '#3f51b5' },
        { text: 'Mentora', color: '#2196f3' }
      ],
      quote: '"Esta é a nossa luta pela sobrevivência."',
      seiyuu: 'Kotono Mitsuishi'
    },
    {
      id: 5,
      number: '05',
      name: 'Kaworu Nagisa',
      title: 'Piloto do EVA-02 (Temporário)',
      subtitle: 'O Quinto Filho - Anjo Caído',
      color: '#9575cd',
      image: 'https://i.pinimg.com/1200x/8a/98/95/8a9895e2a8e76a9de64b253555c337bc.jpg',
      specs: [
        { label: 'EVA:', value: 'Unidade-02 (Temporário)' },
        { label: 'Idade:', value: '15 anos (aparente)' },
        { label: 'Sincronização:', value: 'N/A (Anjo Tabris)' },
        { label: 'Especialidade:', value: 'Piano e Controle Mental' }
      ],
      badges: [
        { text: '17º Anjo - Tabris', color: '#9575cd' },
        { text: 'Último Anjo', color: '#7e57c2' },
        { text: 'Música & Destino', color: '#673ab7' }
      ],
      quote: '"Eu te amo."',
      seiyuu: 'Akira Ishida'
    }
  ];

  // Detecta se é mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => {
      window.removeEventListener('resize', checkMobile);
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
    };
  }, []);

  // Controle por hover no desktop
  const handleMouseEnter = (index) => {
    if (!isMobile) {
      setActiveIndex(index);
    }
  };

  const handleMouseLeave = () => {
    if (!isMobile && hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
  };

  // Controle por toque no mobile
  const handleTouchStart = (e) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (touchStart - touchEnd > 50) {
      // Swipe esquerda
      nextSlide();
    }

    if (touchStart - touchEnd < -50) {
      // Swipe direita
      prevSlide();
    }
  };

  const nextSlide = () => {
    setActiveIndex((prevIndex) => (prevIndex + 1) % characters.length);
  };

  const prevSlide = () => {
    setActiveIndex((prevIndex) => 
      prevIndex === 0 ? characters.length - 1 : prevIndex - 1
    );
  };

  // Auto-rotate para mobile
  useEffect(() => {
    if (isMobile) {
      const interval = setInterval(() => {
        nextSlide();
      }, 5000);
      
      return () => clearInterval(interval);
    }
  }, [isMobile, activeIndex]);

  // Controle por teclado
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft') prevSlide();
      if (e.key === 'ArrowRight') nextSlide();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="slider-container evangelion"
      ref={sliderRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="accordion-slider">
        {characters.map((character, index) => (
          <div
            key={character.id}
            className={`slide ${activeIndex === index ? 'active' : ''}`}
            style={{ 
              backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.9)), url(${character.image})`,
              filter: activeIndex === index ? 'none' : 'grayscale(0.4) brightness(0.5)',
              transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)'
            }}
            onMouseEnter={() => handleMouseEnter(index)}
            onMouseLeave={handleMouseLeave}
            onClick={() => isMobile && setActiveIndex(index === activeIndex ? -1 : index)}
          >
            {/* Número do personagem */}
            <div className="character-number" style={{ color: character.color }}>
              {character.number}
            </div>
            
            <div className="slide-content">
              {/* Nome do personagem */}
              <div className="character-name" style={{ color: character.color }}>
                {character.name}
              </div>
              
              {/* Título */}
              <div className="character-title">
                {character.title}
              </div>
              
              {/* Subtítulo */}
              <div className="character-subtitle">
                {character.subtitle}
              </div>
              
              {/* Especificações */}
              <div className="character-specs">
                {character.specs.map((spec, specIndex) => (
                  <div key={specIndex} className="spec-row">
                    <span className="spec-label">{spec.label}</span>
                    <span className="spec-value">{spec.value}</span>
                  </div>
                ))}
                {/* Seiyuu */}
                <div className="spec-row">
                  <span className="spec-label">Seiyuu:</span>
                  <span className="spec-value">{character.seiyuu}</span>
                </div>
              </div>
              
              {/* Badges */}
              <div className="character-badges">
                {character.badges.map((badge, badgeIndex) => (
                  <div 
                    key={badgeIndex} 
                    className="badge"
                    style={{ 
                      background: `${badge.color}15`,
                      border: `1px solid ${badge.color}30`,
                      color: badge.color
                    }}
                  >
                    <div className="badge-icon" style={{ background: badge.color }}></div>
                    <span>{badge.text}</span>
                  </div>
                ))}
              </div>
              
              {/* Citação */}
              <div className="character-quote" style={{ borderLeftColor: character.color }}>
                "{character.quote}"
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Indicadores (apenas mobile) */}
      {isMobile && (
        <div className="slider-indicators">
          {characters.map((_, index) => (
            <button
              key={index}
              className={`indicator ${activeIndex === index ? 'active' : ''}`}
              onClick={() => setActiveIndex(index)}
              style={{ 
                background: activeIndex === index ? characters[index].color : 'rgba(255,255,255,0.2)'
              }}
              aria-label={`Ir para slide ${index + 1}`}
            />
          ))}
        </div>
      )}

      {/* Controles de navegação (apenas mobile) */}
      {isMobile && (
        <>
          <button 
            className="nav-btn nav-prev" 
            onClick={prevSlide}
            aria-label="Slide anterior"
          >
            ‹
          </button>
          <button 
            className="nav-btn nav-next" 
            onClick={nextSlide}
            aria-label="Próximo slide"
          >
            ›
          </button>
        </>
      )}

    </div>
  );
};

export default CharactersSlider;
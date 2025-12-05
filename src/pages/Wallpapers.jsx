import React, { useState, useEffect } from 'react';
import { FaDownload, FaHeart, FaFilter, FaSearch } from 'react-icons/fa';
import '../styles/wallpapers.css';

const Wallpapers = () => {
  const [wallpapers, setWallpapers] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // 👉 GERA AUTOMATICAMENTE OS 49 WALLPAPERS LOCAIS
  const sampleWallpapers = Array.from({ length: 49 }, (_, i) => ({
    id: i + 1,
    title: `Wallpaper ${i + 1}`,
    category: 'evas', 
    url: `/wallpapers/${i + 1}.jpg`,   // 👈 caminho das imagens
    downloads: Math.floor(Math.random() * 1000),
    likes: Math.floor(Math.random() * 500),
    resolution: '1920x1080',
    favorite: false
  }));

  useEffect(() => {
    // Simula carregamento
    setTimeout(() => {
      setWallpapers(sampleWallpapers);
      setLoading(false);
    }, 700);
  }, []);

  const filteredWallpapers = wallpapers.filter(wallpaper => {
    if (filter !== 'all' && wallpaper.category !== filter) return false;
    if (searchTerm && !wallpaper.title.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const handleDownload = (wallpaper) => {
    const link = document.createElement('a');
    link.href = wallpaper.url;
    link.download = wallpaper.title + '.jpg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const toggleFavorite = (id) => {
    setWallpapers(wallpapers.map(wp => 
      wp.id === id ? { ...wp, favorite: !wp.favorite } : wp
    ));
  };

  const categories = [
    { id: 'all', name: 'Todos' },
    { id: 'evas', name: 'EVAs' },
    { id: 'characters', name: 'Personagens' },
    { id: 'scenes', name: 'Cenas' },
    { id: 'abstract', name: 'Abstratos' }
  ];

  if (loading) {
    return (
      <div className="loading-container">
        <div className="eva-loader"></div>
        <p>Carregando wallpapers...</p>
      </div>
    );
  }

  return (
    <div className="wallpapers-container">
      <div className="wallpapers-header">
        <h1>Wallpapers <span className="eva-red"></span></h1>
      </div>

      <div className="wallpapers-controls">
        <div className="search-bar">
          <FaSearch />
          <input
            type="text"
            placeholder="Buscar wallpapers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="wallpapers-grid">
        {filteredWallpapers.map(wallpaper => (
          <div key={wallpaper.id} className="wallpaper-card eva-card">
            <div className="wallpaper-image">
              <img 
                src={wallpaper.url} 
                alt={wallpaper.title}
                onError={(e) => {
                  e.target.src = "https://via.placeholder.com/800x600?text=Imagem+não+encontrada";
                }}
              />
              <div className="wallpaper-overlay">
                <button 
                  className="favorite-btn"
                  onClick={() => toggleFavorite(wallpaper.id)}
                >
                  <FaHeart className={wallpaper.favorite ? 'favorited' : ''} />
                </button>
                <button 
                  className="download-btn eva-btn"
                  onClick={() => handleDownload(wallpaper)}
                >
                  <FaDownload /> Download
                </button>
              </div>
            </div>
            <div className="wallpaper-info">
              <h3>{wallpaper.title}</h3>
              <div className="wallpaper-meta">
                <span className="resolution">{wallpaper.resolution}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredWallpapers.length === 0 && (
        <div className="no-results">
          <h3>Nenhum wallpaper encontrado</h3>
          <p>Tente usar termos de busca diferentes</p>
        </div>
      )}
    </div>
  );
};

export default Wallpapers;

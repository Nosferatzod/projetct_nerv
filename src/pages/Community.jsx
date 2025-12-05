import React, { useState, useEffect } from 'react';
import { FaHeart, FaComment, FaEdit, FaFilter, FaFire, FaClock, FaSearch } from 'react-icons/fa';
import { theoryService } from '../services/firestoreService';
import '../styles/community.css';

const Community = () => {
  const [theories, setTheories] = useState([]);
  const [newTheory, setNewTheory] = useState({
    title: '',
    content: '',
    category: 'characters'
  });
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const user = JSON.parse(localStorage.getItem('user')) || {};

  useEffect(() => {
    fetchTheories();
  }, [selectedCategory, sortBy]);

  const fetchTheories = async () => {
    try {
      setLoading(true);
      let theoriesData = await theoryService.getAllTheories(selectedCategory !== 'all' ? selectedCategory : 'all');
      
      if (sortBy === 'popular') {
        theoriesData.sort((a, b) => (b.likesCount || 0) - (a.likesCount || 0));
      } else if (sortBy === 'commented') {
        theoriesData.sort((a, b) => (b.commentsCount || 0) - (a.commentsCount || 0));
      }
      
      setTheories(theoriesData);
    } catch (error) {
      console.error('Erro ao buscar teorias:', error);
      alert('Erro ao carregar teorias');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitTheory = async (e) => {
    e.preventDefault();
    
    if (!user.uid) {
      alert('Você precisa estar logado para publicar uma teoria');
      return;
    }
    
    if (!newTheory.title.trim() || !newTheory.content.trim()) {
      alert('Por favor, preencha o título e o conteúdo da teoria');
      return;
    }
    
    if (newTheory.content.length < 100) {
      alert('A teoria deve ter pelo menos 100 caracteres');
      return;
    }

    setSubmitting(true);

    try {
      const theoryData = {
        title: newTheory.title,
        content: newTheory.content,
        authorId: user.uid,
        authorName: user.displayName || 'Piloto Anônimo',
        authorInitial: (user.displayName?.charAt(0) || 'P').toUpperCase(),
        category: newTheory.category,
        excerpt: newTheory.content.substring(0, 150) + '...'
      };

      await theoryService.createTheory(theoryData);
      
      fetchTheories();
      
      setNewTheory({
        title: '',
        content: '',
        category: 'characters'
      });
      
      alert('Teoria publicada com sucesso!');
    } catch (error) {
      console.error('Erro ao publicar teoria:', error);
      alert('Erro ao publicar teoria. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLike = async (theoryId) => {
    if (!user.uid) {
      alert('Você precisa estar logado para curtir teorias');
      return;
    }
    
    try {
      await theoryService.toggleLike(theoryId, user.uid);
      // Atualizar a lista localmente
      setTheories(theories.map(theory => {
        if (theory.id === theoryId) {
          const hasLiked = theory.likes?.includes(user.uid);
          return {
            ...theory,
            likesCount: hasLiked ? theory.likesCount - 1 : theory.likesCount + 1,
            likes: hasLiked 
              ? theory.likes.filter(id => id !== user.uid)
              : [...(theory.likes || []), user.uid]
          };
        }
        return theory;
      }));
    } catch (error) {
      console.error('Erro ao curtir teoria:', error);
    }
  };

  const categories = [
    { id: 'all', name: 'Todas as Categorias' },
    { id: 'characters', name: 'Personagens' },
    { id: 'evas', name: 'EVAs' },
    { id: 'plot', name: 'Enredo' },
    { id: 'symbolism', name: 'Simbologia' },
    { id: 'endings', name: 'Finais' },
    { id: 'theories', name: 'Teorias Gerais' },
    { id: 'analysis', name: 'Análises' },
  ];

  const filteredTheories = theories.filter(theory => {
    if (!searchQuery) return true;
    
    const searchLower = searchQuery.toLowerCase();
    return (
      theory.title.toLowerCase().includes(searchLower) ||
      theory.content.toLowerCase().includes(searchLower) ||
      theory.authorName.toLowerCase().includes(searchLower)
    );
  });

  const getUserInitial = (theory) => {
    return theory.authorInitial || theory.authorName?.charAt(0).toUpperCase() || 'P';
  };
  return (
    <div className="theories-container">
      <div className="theories-header">
        <h1>Posts <span className="text-gradient">/ feadbacks</span></h1>
        <p className="section-subtitle">
          Compartilhe o que voce achou do meu site ou deixe um feadback
        </p>
      </div>

      <div className="theories-controls">
        <div className="controls-top">
          <div className="search-section">
            <div className="search-box">
              <FaSearch />
              <input
                type="text"
                placeholder="Buscar teorias..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

        </div>

      </div>

      <div className="create-theory-section">
        <div className="create-theory-form ayanami-card">
          <h3><FaEdit /> Criar um novo Post</h3>
          
          <form onSubmit={handleSubmitTheory}>
            <div className="form-group">
              <input
                type="text"
                value={newTheory.title}
                onChange={(e) => setNewTheory({...newTheory, title: e.target.value})}
                placeholder="Título da sua teoria..."
                className="ayanami-input"
                required
                disabled={submitting}
              />
            </div>
            
            <div className="form-group">
              <textarea
                value={newTheory.content}
                onChange={(e) => setNewTheory({...newTheory, content: e.target.value})}
                placeholder="Desenvolva sua teoria aqui... (mínimo 100 caracteres)"
                rows="6"
                className="ayanami-input"
                minLength="100"
                required
                disabled={submitting}
              />
              <div className="char-counter">
                {newTheory.content.length}/1000 caracteres
              </div>
            </div>
            
            <div className="form-actions">
              <div className="category-select">
                <select
                  value={newTheory.category}
                  onChange={(e) => setNewTheory({...newTheory, category: e.target.value})}
                  className="ayanami-input"
                  disabled={submitting}
                >
                  {categories.filter(c => c.id !== 'all').map(cat => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <button 
                type="submit" 
                className="submit-btn ayanami-btn"
                disabled={submitting || !user.uid}
              >
                {submitting ? 'Publicando...' : 'Publicar Teoria'}
              </button>
            </div>
            
            {!user.uid && (
              <p className="login-notice">
                Você precisa estar logado para publicar teorias.
              </p>
            )}
          </form>
        </div>
      </div>

      <div className="theories-list-section">
        <div className="theories-header-info">
          <h3>
            {selectedCategory === 'all' ? 'Todos os Posts' : 
              categories.find(c => c.id === selectedCategory)?.name}
            <span className="count-badge">{filteredTheories.length}</span>
          </h3>
        </div>

        {loading ? (
          <div className="loading-theories">
            <div className="ayanami-loader"></div>
            <p>Carregando teorias...</p>
          </div>
        ) : filteredTheories.length === 0 ? (
          <div className="no-theories ayanami-card">
            <h3>Nenhuma teoria encontrada</h3>
            <p>
              {searchQuery 
                ? `Nenhum resultado para "${searchQuery}"`
                : selectedCategory === 'all'
                  ? 'Seja o primeiro a compartilhar uma teoria!'
                  : `Nenhuma teoria na categoria "${categories.find(c => c.id === selectedCategory)?.name}"`
              }
            </p>
            {!searchQuery && (
              <button 
                className="ayanami-btn"
                onClick={() => document.querySelector('.create-theory-form')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Criar Primeira Teoria
              </button>
            )}
          </div>
        ) : (
          <div className="theories-grid">
            {filteredTheories.map(theory => {
              const hasLiked = theory.likes?.includes(user.uid);
              
              return (
                <div key={theory.id} className="theory-card ayanami-card">
                  <div className="theory-header">
                    <div className="theory-author">
                      <div className="author-avatar">
                        {getUserInitial(theory)}
                      </div>
                      <div className="author-info">
                        <h4>{theory.authorName}</h4>
                        <div className="theory-meta">
                          <span className="theory-category">
                            {categories.find(c => c.id === theory.category)?.icon}
                            {categories.find(c => c.id === theory.category)?.name}
                          </span>
                          <span className="theory-date">
                            {theory.createdAt?.toDate ? 
                              new Date(theory.createdAt.toDate()).toLocaleDateString('pt-BR') : 
                              'Data desconhecida'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="theory-content">
                    <h3 className="theory-title">{theory.title}</h3>
                    <p className="theory-excerpt">
                      {theory.excerpt || theory.content.substring(0, 200) + '...'}
                    </p>
                  </div>

                  <div className="theory-stats">
                    <button 
                      className={`stat-btn like-btn ${hasLiked ? 'liked' : ''}`}
                      onClick={() => handleLike(theory.id)}
                      disabled={!user.uid}
                    >
                      <FaHeart />
                      <span>{theory.likesCount || 0}</span>
                    </button>
                    
                    <button className="stat-btn comment-btn">
                      <FaComment />
                      <span>{theory.commentsCount || 0}</span>
                    </button>
                    
                    <div className="theory-views">
                    {theory.views || 0}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Community;
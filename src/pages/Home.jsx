import React, { useState, useEffect } from 'react';
import { FaHeart, FaComment, FaFire, FaUsers, FaStar, FaShieldAlt, FaBolt, FaGhost, FaChevronRight, FaPlus } from 'react-icons/fa';
import { collection, getDocs, limit, query, orderBy } from 'firebase/firestore';
import { db } from '../services/firebase';
import { statsService, theoryService } from '../services/firestoreService';
import CharactersSlider from '../components/CharactersSlider';
import { Link } from 'react-router-dom';
import '../styles/main.css';
import '../styles/characters-slider.css';

const Home = () => {
  const [featuredTheories, setFeaturedTheories] = useState([]);
  const [stats, setStats] = useState({
    users: 0,
    theories: 0,
    likes: 0,
    comments: 0,
    views: 0
  });
  const [loading, setLoading] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);
  const [recentActivity, setRecentActivity] = useState({
    recentTheories: 0,
    recentLikes: 0,
    recentComments: 0
  });

  useEffect(() => {
    fetchHomeData();
  }, []);

  const fetchHomeData = async () => {
    try {
      // Buscar estatísticas reais
      const realStats = await statsService.getAllStats();
      setStats(realStats);
      
      // Buscar atividade recente
      const activity = await statsService.getRecentActivity(7);
      setRecentActivity(activity);
      setLoadingStats(false);

      // Buscar teorias em destaque
      const theoriesRef = collection(db, 'theories');
      const theoriesQuery = query(theoriesRef, orderBy('likesCount', 'desc'), limit(6));
      const theoriesSnapshot = await getDocs(theoriesQuery);
      
      const theories = [];
      theoriesSnapshot.forEach((doc) => {
        theories.push({ 
          id: doc.id, 
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate ? doc.data().createdAt.toDate() : new Date(),
          updatedAt: doc.data().updatedAt?.toDate ? doc.data().updatedAt.toDate() : new Date()
        });
      });
      setFeaturedTheories(theories);
    } catch (error) {
      console.error('Error fetching home data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Função para formatar números grandes
  const formatNumber = (num) => {
    if (!num) return '0';
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
  };

  // Formatar data relativa
  const formatRelativeTime = (date) => {
    if (!date) return 'Data desconhecida';
    
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return 'Agora mesmo';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m atrás`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h atrás`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d atrás`;
    return date.toLocaleDateString('pt-BR');
  };

  return (
    <div className="main-content">
      {/* Banner Hero */}
      <div className="hero-banner" style={{
        background: 'linear-gradient(135deg, rgba(255,23,68,0.1) 0%, rgba(0,229,255,0.1) 100%)',
        padding: '60px 40px',
        borderRadius: '25px',
        border: '1px solid rgba(255,255,255,0.1)',
        marginBottom: '60px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Elementos decorativos */}
        <div style={{
          position: 'absolute',
          top: '-100px',
          right: '-100px',
          width: '300px',
          height: '300px',
          background: 'radial-gradient(circle, rgba(255,23,68,0.1) 0%, transparent 70%)',
          borderRadius: '50%',
          zIndex: 0
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-100px',
          left: '-100px',
          width: '300px',
          height: '300px',
          background: 'radial-gradient(circle, rgba(0,229,255,0.1) 0%, transparent 70%)',
          borderRadius: '50%',
          zIndex: 0
        }} />
        
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 style={{ 
            fontSize: '72px', 
            marginBottom: '20px',
            background: 'linear-gradient(45deg, #ff1744, #00e5ff, #ff1744)',
            backgroundSize: '200% auto',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            fontWeight: '900',
            animation: 'gradientShift 3s ease infinite',
            textAlign: 'center'
          }}>
            NERV
          </h1>
          <p style={{ 
            color: 'rgba(255,255,255,0.85)', 
            fontSize: '22px',
            maxWidth: '800px',
            margin: '0 auto 30px',
            lineHeight: '1.6',
            textAlign: 'center',
            fontWeight: '300'
          }}>
            Explore meu site experimental e que ainda está em desenvolvimento.
          </p>
          
          <div style={{
            display: 'flex',
            gap: '20px',
            justifyContent: 'center',
            flexWrap: 'wrap'
          }}>
            <Link to="/community" style={{
              background: 'transparent',
              color: '#00e5ff',
              border: '2px solid #00e5ff',
              padding: '15px 35px',
              borderRadius: '30px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              EXPLORAR POSTS <FaChevronRight />
            </Link>
          </div>
        </div>
      </div>

      {/* Slider de Personagens */}
      <div className="mb-16">
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '30px',
          padding: '0 20px'
        }}>
          <h2 style={{ 
            fontSize: '36px',
            fontWeight: '800',
            display: 'flex',
            alignItems: 'center',
            gap: '15px'
          }}>
            <span style={{ 
              color: '#ff1744',
              textShadow: '0 0 20px rgba(255,23,68,0.5)'
            }}>Personagens</span> 
            <span style={{ 
              color: '#00e5ff',
              textShadow: '0 0 20px rgba(0,229,255,0.5)'
            }}></span>
          </h2>
        </div>
        <CharactersSlider />
      </div>

      {/* Estatísticas Reais */}
      <div className="mb-16">
        <h2 style={{ 
          fontSize: '36px',
          marginBottom: '40px',
          textAlign: 'center',
          fontWeight: '800',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '15px'
        }}>
          <span><span style={{ 
            color: '#00e5ff',
            textShadow: '0 0 20px rgba(0,229,255,0.5)'
          }}>ESTATÍSTICAS</span></span>
        </h2>

        {/* Grid de Estatísticas */}
        <div className="stats-grid" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '30px',
          marginBottom: '40px'
        }}>
          <div className="card" style={{
            background: 'linear-gradient(135deg, rgba(138, 43, 226, 0.15) 0%, rgba(74, 20, 140, 0.25) 100%)',
            border: '1px solid rgba(138, 43, 226, 0.3)',
            backdropFilter: 'blur(10px)',
            padding: '30px',
            borderRadius: '20px',
            transition: 'all 0.3s ease'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '25px' }}>
              <div style={{
                width: '80px',
                height: '80px',
                background: 'linear-gradient(135deg, #8a2be2, #4a148c)',
                borderRadius: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '32px',
                color: 'white',
                boxShadow: '0 10px 20px rgba(138, 43, 226, 0.3)'
              }}>
                <FaUsers />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ 
                  fontSize: '42px', 
                  fontWeight: '900',
                  background: 'linear-gradient(45deg, #8a2be2, #4a148c)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  marginBottom: '5px'
                }}>
                  {loadingStats ? '...' : formatNumber(stats.users)}
                </div>
                <div style={{ 
                  color: 'rgba(255,255,255,0.7)',
                  fontSize: '14px',
                  textTransform: 'uppercase',
                  letterSpacing: '1.5px',
                  fontWeight: '600'
                }}>Usuários</div>
                <div style={{
                  fontSize: '12px',
                  color: 'rgba(255,255,255,0.5)',
                  marginTop: '5px'
                }}>
                  {recentActivity.recentTheories} novos esta semana
                </div>
              </div>
            </div>
          </div>

          <div className="card" style={{
            background: 'linear-gradient(135deg, rgba(255, 23, 68, 0.15) 0%, rgba(194, 24, 91, 0.25) 100%)',
            border: '1px solid rgba(255, 23, 68, 0.3)',
            backdropFilter: 'blur(10px)',
            padding: '30px',
            borderRadius: '20px',
            transition: 'all 0.3s ease'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '25px' }}>
              <div style={{
                width: '80px',
                height: '80px',
                background: 'linear-gradient(135deg, #ff1744, #c2185b)',
                borderRadius: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '32px',
                color: 'white',
                boxShadow: '0 10px 20px rgba(255, 23, 68, 0.3)'
              }}>
                <FaComment />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ 
                  fontSize: '42px', 
                  fontWeight: '900',
                  background: 'linear-gradient(45deg, #ff1744, #c2185b)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  marginBottom: '5px'
                }}>
                  {loadingStats ? '...' : formatNumber(stats.theories)}
                </div>
                <div style={{ 
                  color: 'rgba(255,255,255,0.7)',
                  fontSize: '14px',
                  textTransform: 'uppercase',
                  letterSpacing: '1.5px',
                  fontWeight: '600'
                }}>Posts</div>
                <div style={{
                  fontSize: '12px',
                  color: 'rgba(255,255,255,0.5)',
                  marginTop: '5px'
                }}>
                </div>
              </div>
            </div>
          </div>

          <div className="card" style={{
            background: 'linear-gradient(135deg, rgba(0, 229, 255, 0.15) 0%, rgba(0, 151, 167, 0.25) 100%)',
            border: '1px solid rgba(0, 229, 255, 0.3)',
            backdropFilter: 'blur(10px)',
            padding: '30px',
            borderRadius: '20px',
            transition: 'all 0.3s ease'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '25px' }}>
              <div style={{
                width: '80px',
                height: '80px',
                background: 'linear-gradient(135deg, #00e5ff, #0097a7)',
                borderRadius: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '32px',
                color: 'white',
                boxShadow: '0 10px 20px rgba(0, 229, 255, 0.3)'
              }}>
                <FaHeart />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ 
                  fontSize: '42px', 
                  fontWeight: '900',
                  background: 'linear-gradient(45deg, #00e5ff, #0097a7)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  marginBottom: '5px'
                }}>
                  {loadingStats ? '...' : formatNumber(stats.likes)}
                </div>
                <div style={{ 
                  color: 'rgba(255,255,255,0.7)',
                  fontSize: '14px',
                  textTransform: 'uppercase',
                  letterSpacing: '1.5px',
                  fontWeight: '600'
                }}>SYNCH RATE</div>
                <div style={{
                  fontSize: '12px',
                  color: 'rgba(255,255,255,0.5)',
                  marginTop: '5px'
                }}>
                  {recentActivity.recentLikes} novos esta semana
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Teorias em Destaque */}
      <div className="mb-16">
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '40px',
          padding: '0 20px'
        }}>
          <h2 style={{ 
            fontSize: '36px',
            fontWeight: '800'
          }}>
            <span style={{ 
              color: '#00e5ff',
              textShadow: '0 0 20px rgba(0,229,255,0.5)'
            }}>Posts</span> 
            <span style={{ 
              color: '#fff',
              marginLeft: '15px'
            }}></span>
          </h2>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '20px'
          }}>
            <div style={{
              fontSize: '14px',
              color: 'rgba(255,255,255,0.6)',
              background: 'rgba(0,229,255,0.1)',
              padding: '8px 20px',
              borderRadius: '25px',
              border: '1px solid rgba(0,229,255,0.3)',
              backdropFilter: 'blur(10px)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <div style={{
                width: '8px',
                height: '8px',
                background: '#00e5ff',
                borderRadius: '50%',
                animation: 'pulse 2s infinite'
              }} />
              <span>MAIOR SYNCH RATE</span>
            </div>
          </div>
        </div>

        {loading ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '80px 40px',
            background: 'rgba(255,255,255,0.02)',
            borderRadius: '20px',
            border: '1px solid rgba(255,255,255,0.05)'
          }}>
            <div className="ayanami-loader" style={{
              width: '60px',
              height: '60px',
              border: '3px solid rgba(255,255,255,0.1)',
              borderTopColor: '#ff1744',
              borderRightColor: '#00e5ff',
              borderRadius: '50%',
              margin: '0 auto 30px',
              animation: 'spin 1.5s linear infinite'
            }}></div>
            <p style={{ 
              color: 'rgba(255,255,255,0.6)',
              fontSize: '18px',
              fontWeight: '300',
              letterSpacing: '1px'
            }}>SINCRONIZANDO COM O MODO-D...</p>
          </div>
        ) : (
          <div className="theories-grid" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
            gap: '30px'
          }}>
            {featuredTheories.map((theory, index) => (
              <div 
                key={theory.id} 
                className="theory-card"
                style={{
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.03) 0%, rgba(0,0,0,0.4) 100%)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '20px',
                  padding: '30px',
                  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  cursor: 'pointer',
                  position: 'relative',
                  overflow: 'hidden',
                  opacity: 0,
                  animation: `fadeInUp 0.6s ease forwards ${index * 0.1}s`
                }}
              >
                {/* Número de destaque */}
                <div style={{
                  position: 'absolute',
                  top: '20px',
                  right: '20px',
                  fontSize: '14px',
                  fontWeight: '900',
                  color: 'rgba(255,255,255,0.1)',
                  background: 'rgba(0,0,0,0.3)',
                  padding: '5px 12px',
                  borderRadius: '15px',
                  border: '1px solid rgba(255,255,255,0.05)'
                }}>
                  #{index + 1}
                </div>
                
                {/* Header do autor */}
                <div className="card-header" style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '15px',
                  marginBottom: '25px'
                }}>
                  <div className="author-avatar" style={{
                    width: '60px',
                    height: '60px',
                    background: `linear-gradient(135deg, ${index % 2 === 0 ? '#ff1744' : '#00e5ff'}, ${index % 2 === 0 ? '#c2185b' : '#0097a7'})`,
                    borderRadius: '15px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                    fontSize: '24px',
                    color: 'white',
                    boxShadow: `0 10px 20px rgba(${index % 2 === 0 ? '255,23,68' : '0,229,255'}, 0.2)`
                  }}>
                    {theory.authorName?.charAt(0).toUpperCase() || 'P'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ 
                      fontWeight: '700', 
                      fontSize: '18px',
                      color: '#fff',
                      marginBottom: '4px'
                    }}>
                      {theory.authorName || 'Piloto Anônimo'}
                    </div>
                    <div style={{ 
                      fontSize: '13px', 
                      color: 'rgba(255,255,255,0.5)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      <span>{formatRelativeTime(theory.createdAt)}</span>
                      <span style={{
                        width: '4px',
                        height: '4px',
                        background: 'rgba(255,255,255,0.3)',
                        borderRadius: '50%'
                      }}></span>
                      <span>{theory.views || 0} visualizações</span>
                    </div>
                  </div>
                </div>
                
                {/* Título da teoria */}
                <h3 className="theory-title" style={{
                  fontSize: '22px',
                  fontWeight: '800',
                  marginBottom: '20px',
                  color: '#fff',
                  lineHeight: '1.4',
                  minHeight: '60px'
                }}>
                  {theory.title}
                </h3>
                
                {/* Conteúdo resumido */}
                <p className="theory-content" style={{
                  color: 'rgba(255,255,255,0.7)',
                  lineHeight: '1.6',
                  marginBottom: '25px',
                  fontSize: '15px',
                  minHeight: '80px'
                }}>
                  {theory.content?.substring(0, 150)}...
                </p>
                
                {/* Estatísticas e categorias */}
                <div className="theory-stats" style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: '20px',
                  borderTop: '1px solid rgba(255,255,255,0.1)'
                }}>
                  <div style={{ display: 'flex', gap: '20px' }}>
                    <div className="stat" style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      color: '#ff6b6b',
                      fontSize: '14px',
                      fontWeight: '600'
                    }}>
                      <FaHeart style={{ fontSize: '16px' }} />
                      <span>{formatNumber(theory.likesCount || 0)}</span>
                    </div>
                    <div className="stat" style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      color: '#00e5ff',
                      fontSize: '14px',
                      fontWeight: '600'
                    }}>
                      <FaComment style={{ fontSize: '16px' }} />
                      <span>{formatNumber(theory.commentsCount || 0)}</span>
                    </div>
                  </div>
                  <div style={{
                    fontSize: '12px',
                    color: 'rgba(255,255,255,0.5)',
                    background: 'rgba(255,255,255,0.05)',
                    padding: '6px 15px',
                    borderRadius: '15px',
                    border: '1px solid rgba(255,255,255,0.1)',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    fontWeight: '600'
                  }}>
                    {theory.category || 'GERAL'}
                  </div>
                </div>
                
                {/* Efeito hover */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: `linear-gradient(135deg, transparent 0%, ${index % 2 === 0 ? 'rgba(255,23,68,0.05)' : 'rgba(0,229,255,0.05)'} 100%)`,
                  opacity: 0,
                  transition: 'opacity 0.3s ease',
                  pointerEvents: 'none'
                }} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CTA Final */}
      <div style={{
        textAlign: 'center',
        padding: '60px 40px',
        background: 'linear-gradient(135deg, rgba(255,23,68,0.1) 0%, rgba(0,229,255,0.1) 100%)',
        borderRadius: '25px',
        border: '1px solid rgba(255,255,255,0.1)',
        marginTop: '40px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Elementos decorativos */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '400px',
          height: '400px',
          background: 'radial-gradient(circle, rgba(255,23,68,0.05) 0%, transparent 70%)',
          borderRadius: '50%',
          zIndex: 0
        }} />
        
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h3 style={{ 
            fontSize: '36px', 
            marginBottom: '20px',
            fontWeight: '800',
            background: 'linear-gradient(45deg, #ff1744, #00e5ff)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text'
          }}>
            Porcurando <span style={{ color: '#ff1744' }}>um novo wallpaper</span>?
          </h3>
          <p style={{ 
            color: 'rgba(255,255,255,0.8)', 
            fontSize: '18px',
            marginBottom: '35px',
            maxWidth: '600px',
            margin: '0 auto 35px',
            lineHeight: '1.6',
            fontWeight: '300'
          }}>
            Aqui da uma olhada no que eu coloquei para você escolher como plano de fundo do seu dispositivo.
          </p>
          <div style={{
            display: 'flex',
            gap: '20px',
            justifyContent: 'center',
            flexWrap: 'wrap'
          }}>
            <Link to="/wallpapers" style={{
              background: 'transparent',
              color: '#00e5ff',
              border: '2px solid #00e5ff',
              padding: '18px 40px',
              borderRadius: '30px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              WALLPAPERS <FaChevronRight />
            </Link>
          </div>
        </div>
      </div>

      {/* Animações CSS */}
      <style>{`
        @keyframes gradientShift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.2); }
        }
        
        .theory-card:hover {
          transform: translateY(-10px);
          border-color: rgba(255, 255, 255, 0.2) !important;
          box-shadow: 
            0 20px 40px rgba(0, 0, 0, 0.3),
            0 0 30px rgba(0, 229, 255, 0.1);
        }
        
        .theory-card:hover .theory-content {
          color: rgba(255, 255, 255, 0.9);
        }
        
        .theory-card:hover > div:last-child {
          opacity: 1;
        }
        
        .card:hover {
          transform: translateY(-5px);
          box-shadow: 0 15px 30px rgba(0, 0, 0, 0.4);
        }
        
        @media (max-width: 768px) {
          .hero-banner h1 {
            font-size: 48px;
          }
          
          .hero-banner p {
            font-size: 18px;
          }
          
          .theories-grid {
            grid-template-columns: 1fr;
          }
          
          .stats-grid {
            grid-template-columns: 1fr;
            gap: 20px;
          }
        }
      `}</style>
    </div>
  );
};

export default Home;
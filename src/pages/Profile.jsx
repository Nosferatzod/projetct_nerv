import React, { useState, useEffect } from 'react';
import { FaUserEdit, FaHistory, FaHeart, FaComment, FaCog, FaSignOutAlt } from 'react-icons/fa';
import { userService } from '../services/firestoreService';
import { auth } from '../services/firebase';
import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import '../styles/profile.css';

const Profile = () => {
  const [userData, setUserData] = useState(null);
  const [editing, setEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('theories');
  const [userTheories, setUserTheories] = useState([]);
  const [userLikes, setUserLikes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    bio: '',
    favoriteCharacter: '',
    location: ''
  });

  const user = JSON.parse(localStorage.getItem('user')) || {};
  const navigate = useNavigate();

  useEffect(() => {
    if (user.uid) {
      fetchUserData();
    }
  }, [user.uid]);

  const fetchUserData = async () => {
    try {
      const data = await userService.getUser(user.uid);
      if (data) {
        setUserData(data);
        setFormData({
          bio: data.bio || '',
          favoriteCharacter: data.favoriteCharacter || 'Shinji',
          location: data.location || ''
        });
      }
    } catch (error) {
      console.error('Erro ao buscar dados do usuário:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      await userService.updateUser(user.uid, formData);
      setUserData(prev => ({ ...prev, ...formData }));
      setEditing(false);
      alert('Perfil atualizado com sucesso!');
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
      alert('Erro ao atualizar perfil');
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      localStorage.removeItem('user');
      navigate('/login');
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    }
  };

  const getUserInitial = () => {
    if (userData?.username) {
      return userData.username.charAt(0).toUpperCase();
    }
    return user.displayName?.charAt(0).toUpperCase() || 'P';
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="ayanami-loader"></div>
        <p>Carregando perfil...</p>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-header ayanami-card">
        <div className="profile-main-info">
          <div className="profile-avatar-large">
            {getUserInitial()}
          </div>
          
          <div className="profile-details">
            <div className="profile-name-section">
              <h1>{userData?.username || user.displayName || 'Piloto'}</h1>
              <button 
                className="edit-profile-btn ayanami-btn-outline"
                onClick={() => setEditing(!editing)}
              >
                <FaUserEdit /> {editing ? 'Cancelar' : 'Editar Perfil'}
              </button>
            </div>
            
            <div className="profile-stats">
              <div className="stat-item">
                <div className="stat-number">
                  {userData?.joinDate ? new Date(userData.joinDate).getFullYear() : '2024'}
                </div>
                <div className="stat-label">Membro desde</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="profile-content">
        <div className="profile-sidebar ayanami-card">
          {editing ? (
            <div className="edit-profile-section">
              <h3>Editar Perfil</h3>
              <div className="edit-form">
                <div className="form-group">
                  <label>Biografia</label>
                  <textarea
                    value={formData.bio}
                    onChange={(e) => setFormData({...formData, bio: e.target.value})}
                    placeholder="Conte um pouco sobre você..."
                    rows="4"
                    maxLength="500"
                  />
                  <div className="char-count">{formData.bio.length}/500</div>
                </div>
                
                <div className="form-group">
                  <label>Personagem Favorito</label>
                  <select
                    value={formData.favoriteCharacter}
                    onChange={(e) => setFormData({...formData, favoriteCharacter: e.target.value})}
                  >
                    <option value="Shinji">Shinji Ikari</option>
                    <option value="Rei">Rei Ayanami</option>
                    <option value="Asuka">Asuka Langley</option>
                    <option value="Misato">Misato Katsuragi</option>
                    <option value="Kaworu">Kaworu Nagisa</option>
                    <option value="Gendo">Gendo Ikari</option>
                    <option value="Mari">Mari Illustrious</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Localização</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({...formData, location: e.target.value})}
                    placeholder="Ex: Tokyo-3"
                  />
                </div>
                
                <div className="form-actions">
                  <button className="ayanami-btn" onClick={handleSaveProfile}>
                    Salvar Alterações
                  </button>
                  <button 
                    className="ayanami-btn-outline"
                    onClick={() => setEditing(false)}
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="profile-info-section">
                <h3>Sobre</h3>
                {userData?.bio ? (
                  <p className="profile-bio">{userData.bio}</p>
                ) : (
                  <p className="empty-bio">Nenhuma biografia ainda.</p>
                )}
                
                <div className="info-grid">
                  <div className="info-item">
                    <span className="info-label">EVA Favorito:</span>
                    <span className="info-value">{userData?.favoriteCharacter || 'Shinji'}</span>
                  </div>
                  
                  {userData?.location && (
                    <div className="info-item">
                      <span className="info-label">Localização:</span>
                      <span className="info-value">{userData.location}</span>
                    </div>
                  )}
                  
                  <div className="info-item">
                    <span className="info-label">Membro desde:</span>
                    <span className="info-value">
                      {userData?.joinDate ? new Date(userData.joinDate).toLocaleDateString('pt-BR') : 'Recém-chegado'}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="profile-actions">
                <button 
                  className="logout-btn ayanami-btn-outline"
                  onClick={handleLogout}
                >
                  <FaSignOutAlt /> Sair da Conta
                </button>
              </div>
            </>
          )}
        </div>

        <div className="profile-main-content">
          <div className="profile-tabs">
            <button 
              className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              <FaCog /> Configurações
            </button>
          </div>

          <div className="tab-content">
            {activeTab === 'settings' && (
              <div className="settings-tab ayanami-card">
                <h3>Configurações da Conta</h3>
                
                <div className="settings-section">
                  <h4>Privacidade</h4>
                  <div className="setting-item">
                    <label>
                      <input type="checkbox" defaultChecked />
                      <span>Perfil público</span>
                    </label>
                    <p className="setting-description">
                      Outros usuários podem ver seu perfil
                    </p>
                  </div>
                  
                  <div className="setting-item">
                    <label>
                      <input type="checkbox" />
                      <span>Mostrar email</span>
                    </label>
                    <p className="setting-description">
                      Outros usuários podem ver seu email
                    </p>
                  </div>
                </div>
                
                <div className="settings-section">
                  <h4>Notificações</h4>
                  <div className="setting-item">
                    <label>
                      <input type="checkbox" defaultChecked />
                      <span>Novos comentários</span>
                    </label>
                  </div>
                  
                  <div className="setting-item">
                    <label>
                      <input type="checkbox" defaultChecked />
                      <span>Curtidas</span>
                    </label>
                  </div>
                </div>
                
                <div className="danger-zone">
                  <h4>Zona de Perigo</h4>
                  <button className="danger-btn">
                    Excluir Conta Permanentemente
                  </button>
                  <p className="danger-warning">
                    Esta ação não pode ser desfeita. Todos os seus dados serão perdidos.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
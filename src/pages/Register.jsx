import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebase';
import VideoBackground from '../components/VideoBackground';
import '../styles/main.css';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    favoriteCharacter: 'Shinji'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (formData.password !== formData.confirmPassword) {
      return setError('As senhas não coincidem');
    }
    
    if (formData.password.length < 6) {
      return setError('A senha deve ter pelo menos 6 caracteres');
    }
    
    setLoading(true);

    try {
      // Criar usuário
      const userCredential = await createUserWithEmailAndPassword(
        auth, 
        formData.email, 
        formData.password
      );
      
      const user = userCredential.user;
      
      // Atualizar perfil
      await updateProfile(user, {
        displayName: formData.username,
        photoURL: `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.username)}&background=4a148c&color=fff`
      });
      
      // Criar documento no Firestore
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        username: formData.username,
        email: user.email,
        favoriteCharacter: formData.favoriteCharacter,
        bio: '',
        joinDate: new Date().toISOString(),
        postsCount: 0,
        likesCount: 0,
        followers: 0,
        following: 0,
        isAdmin: false
      });
      
      // Salvar no localStorage
      localStorage.setItem('user', JSON.stringify({
        uid: user.uid,
        email: user.email,
        displayName: formData.username,
        photoURL: `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.username)}&background=4a148c&color=fff`
      }));
      
      navigate('/');
    } catch (error) {
      console.error('Register error:', error);
      if (error.code === 'auth/email-already-in-use') {
        setError('Este email já está em uso');
      } else {
        setError('Erro ao criar conta');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <VideoBackground type="login" />
      
      <div className="auth-card">
        <div className="auth-header">
          <h1>Register</h1>
        </div>
        
        <form onSubmit={handleSubmit}>
          {error && (
            <div className="error-message" style={{
              background: 'rgba(255, 23, 68, 0.2)',
              border: '1px solid #ff1744',
              color: '#ff6b6b',
              padding: '12px',
              borderRadius: '8px',
              marginBottom: '20px',
              fontSize: '14px'
            }}>
              {error}
            </div>
          )}
          
          <div className="form-group">
            <label className="form-label">NOME DE PILOTO</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              className="form-input"
              placeholder="Shinji Ikari"
              required
              disabled={loading}
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">EMAIL</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="form-input"
              placeholder="piloto@nerv.jp"
              required
              disabled={loading}
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">EVA</label>
            <select
              name="favoriteCharacter"
              value={formData.favoriteCharacter}
              onChange={handleChange}
              className="form-input"
              disabled={loading}
            >
              <option value="Shinji">Shinji Ikari - EVA-01</option>
              <option value="Rei">Rei Ayanami - EVA-00</option>
              <option value="Asuka">Asuka Langley - EVA-02</option>
            </select>
          </div>
          
          <div className="form-group">
            <label className="form-label">password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="form-input"
              placeholder="●●●●●●●●"
              required
              disabled={loading}
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">CONFIRM password</label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="form-input"
              placeholder="●●●●●●●●"
              required
              disabled={loading}
            />
          </div>
          
          <button type="submit" className="btn" disabled={loading}>
            {loading ? 'CRIANDO...' : 'CADASTRAR'}
          </button>
        </form>
        
        <div className="auth-footer">
          <p>
            Já possui conta? <Link to="/login" className="auth-link">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
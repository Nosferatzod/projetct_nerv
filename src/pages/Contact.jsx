import React, { useState } from 'react';
import { FaEnvelope, FaUser, FaPaperPlane, FaMapMarkerAlt, FaPhone } from 'react-icons/fa';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../services/firebase';
import '../styles/contact.css';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    category: 'general'
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await addDoc(collection(db, 'contactMessages'), {
        ...formData,
        createdAt: new Date().toISOString(),
        read: false
      });

      setSubmitted(true);
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: '',
        category: 'general'
      });
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
      alert('Erro ao enviar mensagem. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { value: 'general', label: 'Assunto Geral' },
    { value: 'bug', label: 'Reportar Problema' },
    { value: 'suggestion', label: 'Sugestão' },
    { value: 'collaboration', label: 'Colaboração' },
    { value: 'other', label: 'Outro' }
  ];

  return (
    <div className="contact-container">
      <div className="contact-header">
        <h1>Contato <span className="eva-red">NERV</span></h1>
        <p className="section-subtitle">Entre em contato com o Comandante</p>
      </div>

      <div className="contact-content">
        <div className="contact-info eva-card">
          <h3>Quartel-General NERV</h3>
          <div className="info-item">
            <FaMapMarkerAlt className="info-icon" />
            <div>
              <h4>Localização</h4>
              <p>Tokyo-3, Geofront</p>
            </div>
          </div>
          
          <div className="info-item">
            <FaEnvelope className="info-icon" />
            <div>
              <h4>Email</h4>
              <p>comandante@nerv-community.com</p>
            </div>
          </div>
          
          <div className="info-item">
            <FaPhone className="info-icon" />
            <div>
              <h4>Telefone</h4>
              <p>+81 3-1234-5678</p>
            </div>
          </div>

          <div className="contact-hours">
            <h4>Horário de Operação</h4>
            <p>Segunda a Sexta: 09:00 - 18:00</p>
            <p>Sábado: 10:00 - 16:00</p>
            <p>Domingo: Fechado (Exceto para Emergências de Anjos)</p>
          </div>
        </div>

        <div className="contact-form-container eva-card">
          {submitted ? (
            <div className="success-message">
              <h3>✅ Mensagem Enviada!</h3>
              <p>Sua mensagem foi recebida no quartel-general. Retornaremos em breve.</p>
              <button 
                className="eva-btn"
                onClick={() => setSubmitted(false)}
              >
                Enviar Nova Mensagem
              </button>
            </div>
          ) : (
            <>
              <h3>Enviar Mensagem</h3>
              <form onSubmit={handleSubmit} className="contact-form">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="name">
                      <FaUser /> Seu Nome
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Shinji Ikari"
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="email">
                      <FaEnvelope /> Seu Email
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="shinji@nerv.jp"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="category">Categoria</label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                  >
                    {categories.map(cat => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="subject">Assunto</label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="Ex: Sugestão para novos wallpapers"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="message">Mensagem</label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Escreva sua mensagem aqui..."
                    rows="6"
                    required
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={loading}
                  className="submit-btn eva-btn"
                >
                  <FaPaperPlane />
                  {loading ? 'ENVIANDO...' : 'ENVIAR MENSAGEM'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      <div className="faq-section">
        <h3>Perguntas Frequentes</h3>
        <div className="faq-grid">
          <div className="faq-item eva-card">
            <h4>Posso contribuir com conteúdo?</h4>
            <p>Sim! Aceitamos wallpapers, análises e edits da comunidade.</p>
          </div>
          
          <div className="faq-item eva-card">
            <h4>Como me torno moderador?</h4>
            <p>Entre em contato demonstrando conhecimento e paixão por Evangelion.</p>
          </div>
          
          <div className="faq-item eva-card">
            <h4>Posso sugerir novas funcionalidades?</h4>
            <p>Claro! Use o formulário acima ou crie um tópico na comunidade.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
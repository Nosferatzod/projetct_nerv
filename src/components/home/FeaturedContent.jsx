import React from 'react';
import { FaHeart, FaComment, FaEye } from 'react-icons/fa';

const FeaturedContent = ({ posts, loading }) => {
  if (loading) {
    return (
      <div className="loading-featured">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <section className="featured-section">
      <h2 className="section-title">
        <span className="eva-cyan">DESTAQUES</span> DA COMUNIDADE
      </h2>
      
      <div className="featured-grid">
        {posts.length > 0 ? (
          posts.map(post => (
            <div key={post.id} className="featured-card eva-card">
              <div className="featured-header">
                <img src={post.authorPhoto} alt={post.authorName} />
                <div className="featured-author">
                  <h4>{post.authorName}</h4>
                  <span>{new Date(post.createdAt?.toDate()).toLocaleDateString()}</span>
                </div>
              </div>
              
              <div className="featured-content">
                <p>{post.content.substring(0, 150)}...</p>
                {post.imageUrl && (
                  <div className="featured-image">
                    <img src={post.imageUrl} alt="Post" />
                  </div>
                )}
              </div>
              
              <div className="featured-stats">
                <span><FaHeart /> {post.likes?.length || 0}</span>
                <span><FaComment /> {post.commentsCount || 0}</span>
                <span><FaEye /> {post.views || 0}</span>
              </div>
            </div>
          ))
        ) : (
          <div className="no-featured">
            <h3>Nenhum post em destaque ainda</h3>
            <p>Seja o primeiro a criar conteúdo!</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedContent;
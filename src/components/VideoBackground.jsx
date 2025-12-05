import React from 'react';

const VideoBackground = ({ videoSrc, type = 'eva' }) => {
  // URLs de vídeos de exemplo (substitua pelos seus arquivos)
  const videos = {
    eva: '/videos/eva-background.mp4',
    login: '/videos/login-background.mp4',
    profile: '/videos/profile-background.mp4'
  };

  return (
    <div className="video-background">
      <video 
        autoPlay 
        loop 
        muted 
        playsInline
        key={videoSrc || videos[type]}
      >
        <source src={videoSrc || videos[type]} type="video/mp4" />
        {/* Fallback para navegadores que não suportam vídeo */}
        <div className="video-fallback" 
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'linear-gradient(135deg, #0a0a0a 0%, #4a148c 100%)'
          }}
        />
      </video>
      <div className="video-overlay"></div>
    </div>
  );
};

export default VideoBackground;
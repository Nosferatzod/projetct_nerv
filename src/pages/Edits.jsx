import React, { useState, useEffect } from 'react';
import { FaPlay, FaPause, FaStepForward, FaStepBackward, FaHeart, FaDownload } from 'react-icons/fa';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import '../styles/edits.css';
const Edits = () => {
  const [edits, setEdits] = useState([]);
  const [currentEdit, setCurrentEdit] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [liked, setLiked] = useState({});

  // Edits locais (arquivos na pasta public/videos/)
  const localEdits = [
    {
      id: 1,
      title: 'EKKSTACY - i want to die in your arms (prod. Manget$u)',
      filename: 'eva01.mp4',
      creator: 'Piloto01',
      description: 'Creditos ao canal: ＴＲＡＳＨ 新 ドラゴン ',
      tags: ['EKKSTACY ']
    },
    {
      id: 2,
      title: 'Mad Kelly - In My Room (prod. Mad Kelly)',
      filename: 'eva02.mp4',
      creator: 'ReiFan',
      description: 'Creditos ao canal: ＴＲＡＳＨ 新 ドラゴン ',
      tags: ['rei', 'ayanami', 'emotional']
    },
    {
      id: 3,
      title: 'EKKSTACY - i walk this earth all by myself',
      filename: 'eva03.mp4',
      creator: 'EvangelionFan',
      description: 'Creditos ao canal: ＴＲＡＳＨ 新 ドラゴン ',
      tags: ['compilation', 'highlights', 'classic']
    },
    {
      id: 4,
      title: '⚬ RAZEGOD ✝︎ - She is',
      filename: 'eva04.mp4',
      creator: 'EvangelionFan',
      description: 'Creditos ao canal: ＴＲＡＳＨ 新 ドラゴン ',
      tags: ['compilation', 'highlights', 'classic']
    },
  ];

  useEffect(() => {
    setEdits(localEdits);
  }, []);

  const handleLike = (id) => {
    setLiked({
      ...liked,
      [id]: !liked[id]
    });
  };

  const handleDownload = (edit) => {
    const link = document.createElement('a');
    link.href = `/videos/${edit.filename}`;
    link.download = edit.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrev = () => {
    setCurrentEdit((prev) => (prev === 0 ? edits.length - 1 : prev - 1));
    setIsPlaying(true);
  };

  const handleNext = () => {
    setCurrentEdit((prev) => (prev === edits.length - 1 ? 0 : prev + 1));
    setIsPlaying(true);
  };

  const handlePlayPause = () => {
    const video = document.getElementById('main-video');
    if (video) {
      if (isPlaying) {
        video.pause();
      } else {
        video.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="edits-container">
      <div className="edits-header">
        <h1>Edits <span className="text-gradient">Evangelion</span></h1>
        {/* <p className="section-subtitle"></p> */}
      </div>

      <div className="main-player-section">
        <div className="player-container ayanami-card">
          <div className="video-wrapper">
            <video
              id="main-video"
              src={`/videos/${edits[currentEdit]?.filename}`}
              controls
              autoPlay
              className="video-player"
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              poster={`/videos-thumbnails/${edits[currentEdit]?.filename.replace('.mp4', '.jpg')}`}
            />
          </div>
          
          <div className="player-controls">
            <button className="control-btn" onClick={handlePrev}>
              <FaStepBackward />
            </button>
            <button 
              className="control-btn play-btn"
              onClick={handlePlayPause}
            >
              {isPlaying ? <FaPause /> : <FaPlay />}
            </button>
            <button className="control-btn" onClick={handleNext}>
              <FaStepForward />
            </button>
          </div>

          <div className="video-info">
            <h3>{edits[currentEdit]?.title}</h3>
            <p className="description">{edits[currentEdit]?.description}</p>
            

            <div className="video-actions">
              <button 
                className="action-btn ayanami-btn-outline"
                onClick={() => handleDownload(edits[currentEdit])}
              >
                <FaDownload /> Download
              </button>
            </div>

            <div className="video-tags">
              {edits[currentEdit]?.tags.map((tag, idx) => (
                <span key={idx} className="tag">{tag}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="edits-gallery">
        <h3>Mais Edits</h3>
        
        <Swiper
          modules={[Navigation, Pagination, Autoplay]}
          spaceBetween={20}
          slidesPerView={3}
          navigation
          pagination={{ clickable: true }}
          autoplay={{ delay: 5000 }}
          className="edits-swiper"
          breakpoints={{
            320: { slidesPerView: 1 },
            768: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
        >
          {edits.map((edit, index) => (
            <SwiperSlide key={edit.id}>
              <div 
                className={`edit-thumbnail ${index === currentEdit ? 'active' : ''}`}
                onClick={() => {
                  setCurrentEdit(index);
                  setIsPlaying(true);
                }}
              >
                <div className="thumbnail-image">
                  <img 
                    src={`/video-thumbnails/${edit.filename.replace('.mp4', '.jpg')}`}
                    alt={edit.title}
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&auto=format&fit=crop';
                    }}
                  />
                  <div className="thumbnail-overlay">
                    <FaPlay />
                  </div>
                </div>
                <div className="thumbnail-info">
                  <h4>{edit.title}</h4>
                  <p>{edit.creator}</p>
                  <div className="thumbnail-stats">
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  );
};

export default Edits;
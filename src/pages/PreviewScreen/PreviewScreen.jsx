import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaPlay, FaPause, FaForward, FaBackward, FaTimes } from 'react-icons/fa';
import './PreviewScreen.css';

function PreviewScreen() {
  const navigate = useNavigate();
  const [images, setImages] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const intervalRef = useRef(null);
  const imageRef = useRef(null); // נשתמש בזה כדי למדוד את רוחב התמונה
  const [imageWidth, setImageWidth] = useState(0);

  useEffect(() => {
    const posts = JSON.parse(localStorage.getItem('posts')) || [];
    const now = new Date();

    const activePosts = posts
      .filter(post => {
        const start = new Date(post.startDate);
        const end = new Date(post.endDate);
        return start <= now && now <= end;
      })
      .sort((a, b) => a.priority - b.priority);

    setImages(activePosts);
  }, []);

  useEffect(() => {
    if (isPlaying && images.length > 0) {
      const current = images[currentIndex];
      const duration = (current?.duration || 5) * 1000;

      intervalRef.current = setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % images.length);
      }, duration);

      return () => clearTimeout(intervalRef.current);
    }
  }, [currentIndex, isPlaying, images]);

  useEffect(() => {
    const handleResize = () => {
      if (imageRef.current) {
        setImageWidth(imageRef.current.offsetWidth);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [images, currentIndex]);

  const handleClose = () => navigate('/manage');
  const handleNext = () => setCurrentIndex((prev) => (prev + 1) % images.length);
  const handlePrevious = () => setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  const togglePlay = () => {
    if (isPlaying) {
      clearTimeout(intervalRef.current);
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
    }
  };

  const current = images[currentIndex];

  return (
    <div className="preview-wrapper">
      <div className="toolbar" style={{ width: `${imageWidth}px` }}>
        <button onClick={handleClose} className="close-button" aria-label="סגור">
          <FaTimes />
        </button>
        <div className="nav-icons">
          <FaBackward title="הקודם" className="icon" onClick={handlePrevious} />
          {isPlaying ? (
            <FaPause title="השהה" className="icon" onClick={togglePlay} />
          ) : (
            <FaPlay title="נגן" className="icon" onClick={togglePlay} />
          )}
          <FaForward title="הבא" className="icon" onClick={handleNext} />
        </div>
      </div>

      <div className="image-container">
        {current ? (
          <img
            ref={imageRef}
            src={current.image}
            alt={current.title}
            className="main-image"
          />
        ) : (
          <div className="no-posts">אין מודעות פעילות להצגה</div>
        )}
      </div>
    </div>
  );
}

export default PreviewScreen;

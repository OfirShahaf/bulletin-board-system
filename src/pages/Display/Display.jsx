import React, { useEffect, useState, useRef } from 'react';

function DisplayScreen() {
  const [posts, setPosts] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const intervalRef = useRef(null);
  const reloadRef = useRef(null);

  // חסימת סקרול ברמת המסמך
  useEffect(() => {
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    return () => {
      document.documentElement.style.overflow = 'auto';
      document.body.style.overflow = 'auto';
    };
  }, []);

  // טעינת מודעות תקפות
  useEffect(() => {
    const loadPosts = () => {
      const stored = JSON.parse(localStorage.getItem('posts')) || [];
      const now = new Date();

      const valid = stored
        .filter(p => new Date(p.startDate) <= now && new Date(p.endDate) > now)
        .sort((a, b) => a.priority - b.priority);

      setPosts(valid);
    };

    loadPosts();
    reloadRef.current = setInterval(loadPosts, 60000);

    return () => clearInterval(reloadRef.current);
  }, []);

  // תצוגה מתחלפת לפי זמן
  useEffect(() => {
    if (posts.length === 0) return;

    const duration = (posts[currentIndex]?.duration || 5) * 1000;

    intervalRef.current = setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % posts.length);
    }, duration);

    return () => clearTimeout(intervalRef.current);
  }, [posts, currentIndex]);

  const current = posts[currentIndex];

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        backgroundColor: 'white',
        margin: 0,
        padding: 0,
        overflow: 'hidden',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {current ? (
        <img
          src={current.image}
          alt={current.title}
          style={{
            height: '100%',
            width: 'auto',
            objectFit: 'contain',
          }}
        />
      ) : (
        <div style={{ color: '#444', fontSize: '2rem' }}>אין מודעות להצגה</div>
      )}
    </div>
  );
}

export default DisplayScreen;

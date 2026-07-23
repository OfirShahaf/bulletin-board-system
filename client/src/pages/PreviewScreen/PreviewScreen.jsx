import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaPlay, FaPause, FaForward, FaBackward, FaTimes } from 'react-icons/fa';
import './PreviewScreen.css';

const API_BASE = process.env.REACT_APP_SERVER_URL || 'http://localhost:4000';

export default function PreviewScreen() {
  const [posts, setPosts] = useState([]);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const timerRef = useRef(null);
  const navigate = useNavigate();

  // --- טעינת מודעות ---
  const loadPosts = async () => {
    try {
      let res = await fetch(`${API_BASE}/api/posts/active`);
      if (!res.ok) res = await fetch(`${API_BASE}/posts`);
      const all = await res.json();

      const now = new Date();
      const active = (all || [])
        .filter(p => !p.archived)
        .filter(p => {
          const s = p.startDate ? new Date(p.startDate) : null;
          const e = p.endDate ? new Date(p.endDate) : null;
          if (s && now < s) return false;
          if (e && now > e) return false;
          return true;
        })
        .sort((a, b) => (Number(a.priority ?? 9999) - Number(b.priority ?? 9999)));

      setPosts(active);
      setIdx(0);
    } catch (e) {
      console.error('שגיאה בטעינת מודעות:', e);
      setPosts([]);
      setIdx(0);
    }
  };

  useEffect(() => {
    loadPosts();
    const interval = setInterval(loadPosts, 60_000);
    return () => clearInterval(interval);
  }, []);

  // --- רוטציה לפי משך תצוגה ---
  useEffect(() => {
    if (!playing || !posts.length) return;
    const duration = Number(posts[idx]?.duration) > 0 ? Number(posts[idx].duration) : 10;

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setIdx(i => (i + 1) % posts.length);
    }, duration * 1000);

    return () => timerRef.current && clearTimeout(timerRef.current);
  }, [playing, posts, idx]);

  // --- ניווט מקלדת ---
  const prev = () => { setPlaying(false); setIdx(i => (i - 1 + posts.length) % posts.length); };
  const next = () => { setPlaying(false); setIdx(i => (i + 1) % posts.length); };
  const togglePlay = () => setPlaying(p => !p);

  useEffect(() => {
    const onKey = (e) => {
      if (!posts.length) return;
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === ' ') { e.preventDefault(); togglePlay(); }
      if (e.key === 'Escape') navigate(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [posts.length]);

  const current = posts[idx];
  const imgSrc = current
    ? `${API_BASE}${current.image?.startsWith('/') ? '' : '/'}${current.image || ''}`
    : null;

  return (
    <div className="preview-wrapper">
      {current ? (
        <div className="figure">
          {/* סרגל – מעל התמונה, ברוחב התמונה, X בשמאל, כפתורים במרכז */}
          <div className="toolbar">
            <button
              className="close-button"
              title="סגור"
              onClick={() => navigate(-1)}
              aria-label="סגור"
            >
              <FaTimes />
            </button>

            <button className="icon" title="קודם" onClick={prev} aria-label="קודם">
              <FaBackward />
            </button>
            {playing ? (
              <button className="icon" title="עצור" onClick={togglePlay} aria-label="עצור">
                <FaPause />
              </button>
            ) : (
              <button className="icon" title="נגן" onClick={togglePlay} aria-label="נגן">
                <FaPlay />
              </button>
            )}
            <button className="icon" title="הבא" onClick={next} aria-label="הבא">
              <FaForward />
            </button>
          </div>

          {/* התמונה עצמה */}
          <img
            src={imgSrc}
            alt={current.title || 'post'}
            className="main-image"
          />
        </div>
      ) : (
        <div style={{ width: '100%', height: '100%' }} />
      )}
    </div>
  );
}

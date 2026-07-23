import React, { useEffect, useRef, useState } from 'react';

const API_BASE = process.env.REACT_APP_SERVER_URL || 'http://localhost:4000';

function Display() {
  const [posts, setPosts] = useState([]);
  const [idx, setIdx] = useState(0);
  const rotateTimer = useRef(null);
  const refreshTimer = useRef(null);

  // טעינת מודעות פעילות: קודם endpoint ייעודי ואם לא קיים – /posts וסינון בצד לקוח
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
    } catch (err) {
      console.error('שגיאה בטעינת מודעות:', err);
      setPosts([]);
      setIdx(0);
    }
  };

  useEffect(() => {
    loadPosts();
    // רענון הרשימה פעם בדקה
    refreshTimer.current = setInterval(loadPosts, 60_000);
    return () => clearInterval(refreshTimer.current);
  }, []);

  // רוטציה לפי משך תצוגה
  useEffect(() => {
    if (!posts.length) return;
    const current = posts[idx];
    const durationSec = Number(current?.duration) > 0 ? Number(current.duration) : 10;

    if (rotateTimer.current) clearTimeout(rotateTimer.current);
    rotateTimer.current = setTimeout(() => {
      setIdx(i => (i + 1) % posts.length);
    }, durationSec * 1000);

    return () => rotateTimer.current && clearTimeout(rotateTimer.current);
  }, [posts, idx]);

  // עצירה כשמסך לא פעיל
  useEffect(() => {
    const onVis = () => {
      if (document.hidden && rotateTimer.current) clearTimeout(rotateTimer.current);
      else setIdx(i => i);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const current = posts[idx];
  const imgSrc = current
    ? `${API_BASE}${current.image?.startsWith('/') ? '' : '/'}${current.image || ''}`
    : null;

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        background: 'white',
        margin: 0,
        padding: 0,
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      {current ? (
        <img
          src={imgSrc}
          alt={current.title || 'post'}
          style={{
            height: '100vh',   // גובה מסך מלא
            width: 'auto',     // שמירת פרופורציה
            maxWidth: '100vw', // לא לחרוג לרוחב
            objectFit: 'contain',
            display: 'block'
          }}
        />
      ) : (
        // מסך לבן נקי כשאין מודעות
        <div style={{ width: '100vw', height: '100vh', background: 'white' }} />
      )}
    </div>
  );
}

export default Display;


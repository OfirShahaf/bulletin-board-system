import { API_BASE } from '../../config';
import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './ManageBoard.css';

function ManageBoard() {
  const [posts, setPosts] = useState([]);
  const [selectedTitles, setSelectedTitles] = useState([]);
  const navigate = useNavigate();

  const fetchPostsFromServer = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/posts`);
      const allPosts = await response.json();
      const now = new Date();
      const validPosts = allPosts.filter(p => new Date(p.endDate) > now && !p.archived);
      updateAndRankPosts(validPosts);
    } catch (error) {
      console.error('שגיאה בטעינת מודעות מהשרת:', error);
    }
  }, []);

  useEffect(() => {
    fetchPostsFromServer();
    const interval = setInterval(() => {
      fetchPostsFromServer();
    }, 60000);
    return () => clearInterval(interval);
  }, [fetchPostsFromServer]);

  const updateAndRankPosts = (updatedPosts) => {
    const reRanked = updatedPosts
      .sort((a, b) => a.priority - b.priority)
      .map((post, index) => ({
        ...post,
        priority: index + 1
      }));
    setPosts(reRanked);
  };

  const handleCheckboxChange = (title) => {
    setSelectedTitles(prev =>
      prev.includes(title) ? prev.filter(t => t !== title) : [...prev, title]
    );
  };

  const handleDelete = () => {
    fetch(`${API_BASE}/delete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ titles: selectedTitles }),
    })
      .then(res => res.json())
      .then(() => {
        const updated = posts.filter(p => !selectedTitles.includes(p.title));
        updateAndRankPosts(updated);
        setSelectedTitles([]);
      })
      .catch(err => {
        console.error('שגיאה במחיקה:', err);
        alert('אירעה שגיאה במחיקה מהשרת');
      });
  };

  const handleArchive = async (title) => {
    try {
      const res = await fetch(`${API_BASE}/archive/${encodeURIComponent(title)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ archived: true }),
      });

      if (!res.ok) throw new Error('שגיאה בהעברה לארכיון');

      const updatedPosts = posts.filter(p => p.title !== title);
      updateAndRankPosts(updatedPosts);
    } catch (err) {
      console.error('שגיאה בארכוב:', err);
      alert('אירעה שגיאה בהעברת המודעה לארכיון');
    }
  };

  const formatTime24 = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  const handlePreview = () => {
    localStorage.setItem('posts', JSON.stringify(posts));
    navigate('/preview');
  };

  return (
    <div className="manage-board-container" dir="rtl">
      <h2 className="manage-board-title">ניהול לוח מודעות</h2>

      <div className="manage-board-actions">
        <button className="manage-button" onClick={() => navigate('/add')}>הוסף מודעה</button>
        <button className="manage-button" onClick={() => navigate('/archive')}>ארכיון</button>
        <button className="preview-button" onClick={handlePreview}>תצוגה מקדימה</button>
      </div>

      <table className="manage-board-table">
        <thead>
          <tr>
            <th>בחר</th>
            <th>כותרת</th>
            <th>דירוג</th>
            <th>תאריך התחלה</th>
            <th>תאריך סיום</th>
            <th>משך תצוגה (בשניות)</th>
            <th>אפשרויות</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => (
            <tr key={post.title}>
              <td>
                <input
                  type="checkbox"
                  checked={selectedTitles.includes(post.title)}
                  onChange={() => handleCheckboxChange(post.title)}
                />
              </td>
              <td>{post.title}</td>
              <td>{post.priority}</td>
              <td>
                <div>{new Date(post.startDate).toLocaleDateString()}</div>
                <div>{formatTime24(post.startDate)}</div>
              </td>
              <td>
                <div>{new Date(post.endDate).toLocaleDateString()}</div>
                <div>{formatTime24(post.endDate)}</div>
              </td>
              <td>{post.duration}</td>
              <td>
                <div className="manage-board-options horizontal spaced">
                  <button className="option-button" onClick={() => navigate(`/edit/${post.title}`)}>ערוך מודעה</button>
                  <button className="option-button" onClick={() => handleArchive(post.title)}>העבר לארכיון</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="manage-board-footer">
        <button className="delete-button" onClick={handleDelete}>מחק מודעות</button>
      </div>
    </div>
  );
}

export default ManageBoard;

















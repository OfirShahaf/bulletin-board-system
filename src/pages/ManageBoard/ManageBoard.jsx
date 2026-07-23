import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './ManageBoard.css';

function ManageBoard() {
  const [posts, setPosts] = useState([]);
  const [selectedTitles, setSelectedTitles] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const storedPosts = JSON.parse(localStorage.getItem('posts')) || [];
    const now = new Date();

    // סינון פוסטים שפג תוקפם
    const validPosts = storedPosts.filter(post => new Date(post.endDate) > now);
    updateAndRankPosts(validPosts);

    // ⏱️ הפעלה אוטומטית כל דקה להסרת מודעות שפג תוקפן
    const interval = setInterval(() => {
      const current = JSON.parse(localStorage.getItem('posts')) || [];
      const stillValid = current.filter(post => new Date(post.endDate) > new Date());
      updateAndRankPosts(stillValid);
    }, 60000); // 60,000 מילישניות = דקה

    return () => clearInterval(interval); // ניקוי הטיימר כשעוזבים את העמוד
  }, []);

  // ✅ פונקציה משותפת לעדכון רשימת פוסטים + דירוגים
  const updateAndRankPosts = (updatedPosts) => {
    const reRanked = updatedPosts
      .sort((a, b) => a.priority - b.priority)
      .map((post, index) => ({
        ...post,
        priority: index + 1
      }));

    localStorage.setItem('posts', JSON.stringify(reRanked));
    setPosts(reRanked);
  };

  const handleCheckboxChange = (title) => {
    setSelectedTitles((prev) =>
      prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title]
    );
  };

  const handleDelete = () => {
    const storedPosts = JSON.parse(localStorage.getItem('posts')) || [];
    const updatedPosts = storedPosts.filter((post) => !selectedTitles.includes(post.title));
    updateAndRankPosts(updatedPosts);
    setSelectedTitles([]);
  };

  const handleArchive = (title) => {
    const postToArchive = posts.find((p) => p.title === title);
    const updatedPosts = posts.filter((p) => p.title !== title);

    const archived = JSON.parse(localStorage.getItem('archived')) || [];
    localStorage.setItem('archived', JSON.stringify([...archived, postToArchive]));

    updateAndRankPosts(updatedPosts);
  };

  const formatTime24 = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  return (
    <div className="manage-board-container" dir="rtl">
      <h2 className="manage-board-title">ניהול לוח מודעות</h2>
      <div className="manage-board-actions">
        <button className="manage-button" onClick={() => navigate('/add')}>הוסף מודעה</button>
        <button className="manage-button" onClick={() => navigate('/archive')}>ארכיון</button>
        <button className="preview-button" onClick={() => navigate('/preview')}>תצוגה מקדימה</button>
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









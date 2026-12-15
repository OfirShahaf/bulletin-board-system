import { API_BASE } from '../../config';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import './ArchiveBoard.css';

function ArchiveBoard() {
  const [archived, setArchived] = useState([]);
  const [previewPost, setPreviewPost] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();

  const fetchArchived = () => {
    fetch(`${API_BASE}/archive`)
      .then((res) => res.json())
      .then((data) => setArchived(data))
      .catch((err) => {
        console.error('שגיאה בטעינת הארכיון:', err);
        setArchived([]);
      });
  };

  useEffect(() => {
    fetchArchived();
  }, []);

  const handlePreview = (post) => {
    setPreviewPost(post);
  };

  const handleClosePreview = () => {
    setPreviewPost(null);
  };

  const handleRestore = (title) => {
    navigate(`/restore/${title}`);
  };

  const handleDelete = (title) => {
    fetch(`${API_BASE}/archive/${title}`, {
      method: 'DELETE'
    })
      .then(res => res.json())
      .then(() => fetchArchived())
      .catch(err => {
        console.error('שגיאה במחיקת מודעה מהארכיון:', err);
        alert('אירעה שגיאה במחיקת המודעה');
      });
  };

  const handleBack = () => {
    navigate('/manage');
  };

  return (
    <div className="archive-board-container" dir="rtl">
      <h2 className="archive-board-title">ארכיון</h2>

      {errorMessage && <div className="error-message-popup">{errorMessage}</div>}

      {archived.length > 0 ? (
        <table className="archive-board-table">
          <thead>
            <tr>
              <th>כותרת</th>
              <th>תצוגה מקדימה</th>
              <th>שחזר</th>
              <th>מחק</th>
            </tr>
          </thead>
          <tbody>
            {archived.map((post) => (
              <tr key={post.title}>
                <td>{post.title}</td>
                <td>
                  <button
                    className="preview-button"
                    onClick={() => handlePreview(post)}
                  >
                    תצוגה מקדימה
                  </button>
                </td>
                <td>
                  <button
                    className="restore-button"
                    onClick={() => handleRestore(post.title)}
                  >
                    שחזר
                  </button>
                </td>
                <td>
                  <button
                    className="archive-delete-button"
                    onClick={() => handleDelete(post.title)}
                  >
                    מחק
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="text-center text-gray-600">אין מודעות בארכיון</p>
      )}

      {archived.length > 0 && (
        <div className="archive-board-footer">
          <button className="back-button" onClick={handleBack}>חזרה</button>
        </div>
      )}

      {previewPost && (
        <div className="preview-overlay" onClick={handleClosePreview}>
          <div className="preview-container" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={handleClosePreview}
              className="close-preview-button"
              aria-label="סגור"
            >
              <X size={24} color="#fff" />
            </button>
            <img
              src={previewPost.image.startsWith('http') ? previewPost.image : `${API_BASE}${previewPost.image}`}
              alt={previewPost.title}
              className="preview-image"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default ArchiveBoard;








































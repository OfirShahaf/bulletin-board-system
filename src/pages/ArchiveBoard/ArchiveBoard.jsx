// ArchiveBoard.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import './ArchiveBoard.css';

function ArchiveBoard() {
  const [archived, setArchived] = useState([]);
  const [previewPost, setPreviewPost] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem('archived')) || [];
    setArchived(data);
  }, []);

  const handlePreview = (title) => {
    const post = archived.find((p) => p.title === title);
    if (post) setPreviewPost(post);
  };

  const handleClosePreview = () => {
    setPreviewPost(null);
  };

  const handleRestore = (title) => {
    navigate(`/restore/${title}`);
  };

  const handleDelete = (title) => {
    const updated = archived.filter((p) => p.title !== title);
    localStorage.setItem('archived', JSON.stringify(updated));
    setArchived(updated);
  };

  const handleBack = () => {
    navigate('/manage');
  };

  return (
    <div className="archive-board-container" dir="rtl">
      <h2 className="archive-board-title">ארכיון</h2>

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
                    onClick={() => handlePreview(post.title)}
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

      {/* תצוגת תמונה מקדימה - בסגנון ChatGPT */}
{previewPost && (
  <div className="preview-overlay">
    <div className="preview-container">
      <button
        onClick={handleClosePreview}
        className="close-preview-button"
        aria-label="סגור"
      >
        <X size={24} color="#fff" />
      </button>
      <img
        src={previewPost.image}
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





































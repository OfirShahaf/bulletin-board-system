import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './AddPost.css';

function AddPost() {
  const [title, setTitle] = useState('');
  const [image, setImage] = useState(null);
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');
  const [duration, setDuration] = useState(10);
  const [priority, setPriority] = useState('');
  const [maxPriority, setMaxPriority] = useState(1);

  const navigate = useNavigate();

  useEffect(() => {
    const posts = JSON.parse(localStorage.getItem('posts')) || [];
    setMaxPriority(posts.length + 1);
    setPriority(posts.length + 1);

    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const timeNow = now.toTimeString().slice(0, 5);
    setStartDate(today);
    setStartTime(timeNow);
    setEndDate(today);
    setEndTime(timeNow);
  }, []);

  const showError = (msg) => window.alert(msg);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!image) return showError('לא נבחר קובץ');
    if (!startDate) return showError('לא נבחר תאריך התחלה');
    if (!startTime) return showError('לא נבחר שעת התחלה');
    if (!endDate) return showError('לא נבחר תאריך סיום');
    if (!endTime) return showError('לא נבחר שעת סיום');

    const finalTitle = title.trim() || image.name.split('.')[0];
    const posts = JSON.parse(localStorage.getItem('posts')) || [];

    if (posts.some(post => post.title === finalTitle)) {
      return showError('כבר קיימת מודעה עם שם זהה');
    }

    const newPost = {
      title: finalTitle,
      image: URL.createObjectURL(image),
      startDate: `${startDate}T${startTime}`,
      endDate: `${endDate}T${endTime}`,
      duration,
      priority: parseInt(priority)
    };

    const newPriority = newPost.priority;
    const adjustedPosts = posts.map((post) =>
      post.priority >= newPriority
        ? { ...post, priority: post.priority + 1 }
        : post
    );

    adjustedPosts.push(newPost);
    localStorage.setItem('posts', JSON.stringify(adjustedPosts));

    navigate('/manage');
  };

  const handleBack = () => navigate('/manage');

  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const currentTime = now.toTimeString().slice(0, 5);

  return (
    <div className="add-post-container">
      <h1 className="add-post-title">הוספת מודעה</h1>
      <form className="add-post-form" onSubmit={handleSubmit} dir="rtl">
        <div className="form-group align-file-input">
          <label>הוסף תמונה</label>
          <div className="file-row">
            <button
              type="button"
              onClick={() => document.getElementById('imageUpload').click()}
              className="file-button"
            >
              Choose File
            </button>
            <input
              type="text"
              readOnly
              value={image ? image.name : 'No file chosen'}
              className="file-name-display"
            />
            <input
              id="imageUpload"
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  setImage(file);
                  setTitle(file.name.split('.')[0]);
                }
              }}
              style={{ display: 'none' }}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>כותרת</label>
          <input
             type="text"
             value={title}
             readOnly
             className="title-input readonly"
          />
        </div>

        <div className="form-group-inline">
          <label>תאריך התחלה</label>
          <div>
            <input type="date" value={startDate} min={today} onChange={(e) => setStartDate(e.target.value)} required />
            <input type="time" value={startTime} min={startDate === today ? currentTime : undefined} onChange={(e) => setStartTime(e.target.value)} required />
          </div>
        </div>

        <div className="form-group-inline">
          <label>תאריך סיום</label>
          <div>
            <input type="date" value={endDate} min={startDate} onChange={(e) => setEndDate(e.target.value)} required />
            <input type="time" value={endTime} min={endDate === startDate ? startTime : undefined} onChange={(e) => setEndTime(e.target.value)} required />
          </div>
        </div>

        <div className="form-group small-field">
          <label>משך תצוגה (בשניות)</label>
          <input type="number" value={duration} onChange={(e) => setDuration(Math.max(0, e.target.value))} required />
        </div>

        <div className="form-group small-field">
          <label>דירוג</label>
          <select value={priority} onChange={(e) => setPriority(e.target.value)}>
            {Array.from({ length: maxPriority }, (_, i) => i + 1).map((num) => (
              <option key={num} value={num}>{num}</option>
            ))}
          </select>
        </div>

        <div className="buttons-row">
          <button type="button" onClick={handleBack} className="cancel-button">חזרה</button>
          <button type="submit" className="submit-button">הוספה</button>
          
        </div>
      </form>
    </div>
  );
}

export default AddPost;






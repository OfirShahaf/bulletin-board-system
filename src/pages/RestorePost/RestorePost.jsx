import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './RestorePost.css';

function RestorePost() {
  const { title } = useParams();
  const [post, setPost] = useState(null);
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');
  const [duration, setDuration] = useState(10);
  const [priority, setPriority] = useState('');
  const [maxPriority, setMaxPriority] = useState(1);
  const navigate = useNavigate();

  useEffect(() => {
    const archived = JSON.parse(localStorage.getItem('archived')) || [];
    const posts = JSON.parse(localStorage.getItem('posts')) || [];
    const found = archived.find((p) => p.title === title);

    if (found) {
      setPost(found);
      setStartDate(found.startDate.split('T')[0]);
      setStartTime(found.startDate.split('T')[1].slice(0, 5));
      setEndDate(found.endDate.split('T')[0]);
      setEndTime(found.endDate.split('T')[1].slice(0, 5));
      setDuration(found.duration);
      setPriority(posts.length + 1);
      setMaxPriority(posts.length + 1);
    }
  }, [title]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!post) return;

    const newPost = {
      ...post,
      startDate: `${startDate}T${startTime}`,
      endDate: `${endDate}T${endTime}`,
      duration,
      priority: parseInt(priority)
    };

    const posts = JSON.parse(localStorage.getItem('posts')) || [];
    const adjustedPosts = posts.map((p) =>
      p.priority >= newPost.priority ? { ...p, priority: p.priority + 1 } : p
    );

    adjustedPosts.push(newPost);

    const archived = JSON.parse(localStorage.getItem('archived')) || [];
    const filteredArchived = archived.filter((p) => p.title !== title);

    localStorage.setItem('archived', JSON.stringify(filteredArchived));
    localStorage.setItem('posts', JSON.stringify(adjustedPosts));
    navigate('/manage');
  };

  const handleBack = () => navigate('/archive');

  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const currentTime = now.toTimeString().slice(0, 5);

  if (!post) return <p className="text-center mt-10">טוען נתונים...</p>;

  return (
    <div className="add-post-container">
      <h1 className="add-post-title">שחזור מודעה</h1>
      <form className="add-post-form" onSubmit={handleSubmit} dir="rtl">
        <div className="form-group">
          <label>כותרת</label>
          <input
            type="text"
            value={post.title}
            readOnly
            className="title-input readonly"
          />
        </div>

        <div className="form-group-inline">
          <label>תאריך התחלה</label>
          <div>
            <input type="date" value={startDate} min={today} onChange={(e) => setStartDate(e.target.value)} />
            <input type="time" value={startTime} min={startDate === today ? currentTime : undefined} onChange={(e) => setStartTime(e.target.value)} />
          </div>
        </div>

        <div className="form-group-inline">
          <label>תאריך סיום</label>
          <div>
            <input type="date" value={endDate} min={startDate} onChange={(e) => setEndDate(e.target.value)} />
            <input type="time" value={endTime} min={endDate === startDate ? startTime : undefined} onChange={(e) => setEndTime(e.target.value)} />
          </div>
        </div>

        <div className="form-group small-field">
          <label>משך תצוגה (בשניות)</label>
          <input
            type="number"
            value={duration}
            min="0"
            onChange={(e) => setDuration(Math.max(0, e.target.value))}
          />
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
          <button type="button" onClick={handleBack} className="cancel-button">ביטול</button>
          <button type="submit" className="submit-button">שחזר</button>
        </div>
      </form>
    </div>
  );
}

export default RestorePost;
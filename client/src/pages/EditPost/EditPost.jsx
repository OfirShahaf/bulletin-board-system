import { API_BASE } from '../../config';
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './EditPost.css';

function EditPost() {
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');
  const [duration, setDuration] = useState(10);
  const [priority, setPriority] = useState(1);
  const [maxPriority, setMaxPriority] = useState(1);
  const [startDateTimePassed, setStartDateTimePassed] = useState(false);

  const navigate = useNavigate();
  const { title: postTitle } = useParams();

  useEffect(() => {
    fetch(`${API_BASE}/posts`)
      .then(res => res.json())
      .then(posts => {
        const post = posts.find(p => p.title === postTitle);

        if (post) {
          setTitle(post.title);

          const [sDate, sTime] = post.startDate.split('T');
          const [eDate, eTime] = post.endDate.split('T');

          const activePosts = posts.filter(p => !p.archived);

          setStartDate(sDate);
          setStartTime(sTime.slice(0, 5));
          setEndDate(eDate);
          setEndTime(eTime.slice(0, 5));
          setDuration(post.duration);
          setPriority(post.priority);
          setMaxPriority(activePosts.length);

          const now = new Date();
          const startDateTime = new Date(post.startDate);
          setStartDateTimePassed(now > startDateTime);
        } else {
          alert('מודעה לא נמצאה');
          navigate('/manage');
        }
      })
      .catch(err => {
        console.error('שגיאה בטעינת נתוני המודעה מהשרת:', err);
        alert('שגיאה בטעינת נתוני המודעה מהשרת');
        navigate('/manage');
      });
  }, [postTitle, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const updatedPost = {
      title,
      startDate: `${startDate}T${startTime}`,
      endDate: `${endDate}T${endTime}`,
      duration,
      priority: parseInt(priority)
    };

    try {
      const res = await fetch(`${API_BASE}/posts/${encodeURIComponent(postTitle)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedPost)
      });

      if (!res.ok) throw new Error('שגיאה בעדכון המודעה');
      navigate('/manage');
    } catch (err) {
      console.error(err);
      alert('עדכון המודעה נכשל');
    }
  };

  const handleBack = () => navigate('/manage');

  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const currentTime = now.toTimeString().slice(0, 5);

  return (
    <div className="add-post-container">
      <h1 className="add-post-title">עריכת מודעה</h1>
      <form className="add-post-form" onSubmit={handleSubmit} dir="rtl">
        <div className="form-group">
          <label>כותרת</label>
          <input type="text" value={title} readOnly className="title-input readonly" />
        </div>

        <div className="form-group-inline">
          <label>תאריך התחלה</label>
          <div>
            <input type="date" value={startDate} min={today} onChange={(e) => setStartDate(e.target.value)} disabled={startDateTimePassed} />
            <input type="time" value={startTime} min={startDate === today ? currentTime : undefined} onChange={(e) => setStartTime(e.target.value)} disabled={startDateTimePassed} />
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
          <input type="number" value={duration} min="0" onChange={(e) => setDuration(Math.max(0, e.target.value))} />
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
          <button type="submit" className="submit-button">שמור שינויים</button>
        </div>
      </form>
    </div>
  );
}

export default EditPost;














import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './EditPost.css';

function EditPost() {
  const [title, setTitle] = useState('');
  const [image, setImage] = useState(null);
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');
  const [duration, setDuration] = useState(10);
  const [priority, setPriority] = useState('');
  const [maxPriority, setMaxPriority] = useState(1);
  const [startDateTimePassed, setStartDateTimePassed] = useState(false);

  const navigate = useNavigate();
  const { title: postTitle } = useParams();

  useEffect(() => {
    const posts = JSON.parse(localStorage.getItem('posts')) || [];
    const post = posts.find(p => p.title === postTitle);

    if (post) {
      setTitle(post.title);
      setImage(post.image);

      const [sDate, sTime] = post.startDate.split('T');
      const [eDate, eTime] = post.endDate.split('T');

      setStartDate(sDate);
      setStartTime(sTime);
      setEndDate(eDate);
      setEndTime(eTime);
      setDuration(post.duration);
      setPriority(post.priority);
      setMaxPriority(posts.length);

      const now = new Date();
      const startDateTime = new Date(post.startDate);
      setStartDateTimePassed(now > startDateTime);
    } else {
      alert('מודעה לא נמצאה');
      navigate('/manage');
    }
  }, [postTitle, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();

    const updatedPost = {
      title,
      image,
      startDate: `${startDate}T${startTime}`,
      endDate: `${endDate}T${endTime}`,
      duration,
      priority: parseInt(priority)
    };

    let posts = JSON.parse(localStorage.getItem('posts')) || [];
    const originalPost = posts.find(p => p.title === postTitle);
    const originalPriority = originalPost ? originalPost.priority : updatedPost.priority;

    posts = posts.filter(p => p.title !== postTitle);

    if (originalPriority !== updatedPost.priority) {
      posts = posts.map(post => {
        if (originalPriority < updatedPost.priority) {
          if (post.priority > originalPriority && post.priority <= updatedPost.priority) {
            return { ...post, priority: post.priority - 1 };
          }
        } else if (originalPriority > updatedPost.priority) {
          if (post.priority >= updatedPost.priority && post.priority < originalPriority) {
            return { ...post, priority: post.priority + 1 };
          }
        }
        return post;
      });
    }

    posts.push(updatedPost);
    localStorage.setItem('posts', JSON.stringify(posts));
    navigate('/manage');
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





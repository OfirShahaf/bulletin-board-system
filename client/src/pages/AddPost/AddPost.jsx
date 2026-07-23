import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './AddPost.css';

// כתובת בסיס ל-API
const API_BASE =
  process.env.REACT_APP_SERVER_URL || 'http://localhost:4000';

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
  const [errorMessage, setErrorMessage] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    const init = async () => {
      try {
        const response = await fetch(`${API_BASE}/posts`);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const posts = await response.json();
        const activePosts = posts.filter((post) => !post.archived);

        const nextPriority = activePosts.length + 1;

        setMaxPriority(nextPriority);
        setPriority(nextPriority);
      } catch (error) {
        console.error('שגיאה בטעינת מודעות קיימות:', error);

        setErrorMessage(
          'שגיאה בטעינת מודעות קיימות. בדוק שהשרת על פורט 4000 פעיל.'
        );
      }
    };

    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const timeNow = now.toTimeString().slice(0, 5);

    setStartDate(today);
    setStartTime(timeNow);
    setEndDate(today);
    setEndTime(timeNow);

    init();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    if (!image) {
      setErrorMessage('לא נבחר קובץ');
      return;
    }

    if (!startDate || !startTime || !endDate || !endTime) {
      setErrorMessage('יש למלא את כל שדות התאריך והשעה');
      return;
    }

    const now = new Date();
    now.setSeconds(0, 0);

    const start = new Date(`${startDate}T${startTime}`);
    const end = new Date(`${endDate}T${endTime}`);

    if (start.getTime() < now.getTime()) {
      setErrorMessage('לא ניתן להגדיר זמן התחלה שכבר עבר.');
      return;
    }

    if (end <= start) {
      setErrorMessage('זמן הסיום חייב להיות אחרי זמן ההתחלה.');
      return;
    }

    const finalTitle =
      title.trim() || image.name.replace(/\.[^/.]+$/, '');

    try {
      // בדיקת כפילות כותרת
      const postsResponse = await fetch(`${API_BASE}/posts`);

      if (!postsResponse.ok) {
        throw new Error(`HTTP ${postsResponse.status}`);
      }

      const existingPosts = await postsResponse.json();

      const duplicateExists = existingPosts.some(
        (post) => post.title === finalTitle
      );

      if (duplicateExists) {
        setErrorMessage('מודעה עם כותרת זו כבר קיימת');
        return;
      }

      // FormData שולח גם את הקובץ וגם את נתוני המודעה
      const formData = new FormData();

      formData.append('image', image);
      formData.append('title', finalTitle);
      formData.append('startDate', `${startDate}T${startTime}`);
      formData.append('endDate', `${endDate}T${endTime}`);
      formData.append('duration', String(Number(duration) || 0));
      formData.append('priority', String(Number(priority) || 1));
      formData.append('archived', 'false');

      const saveResponse = await fetch(`${API_BASE}/save-post`, {
        method: 'POST',
        body: formData
      });

      const responseText = await saveResponse.text();

      let responseData = {};

      try {
        responseData = JSON.parse(responseText);
      } catch {
        throw new Error(
          'השרת החזיר תשובה שאינה JSON. בדוק את הנתיב /save-post.'
        );
      }

      if (!saveResponse.ok) {
        throw new Error(
          responseData.error || `שגיאת שרת HTTP ${saveResponse.status}`
        );
      }

      navigate('/manage');
    } catch (error) {
      console.error('שגיאה בהוספת מודעה:', error);
      setErrorMessage(error.message || 'שגיאה כללית');
    }
  };

  const handleImageChange = (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) {
      return;
    }

    setImage(selectedFile);

    const fileNameWithoutExtension = selectedFile.name.replace(
      /\.[^/.]+$/,
      ''
    );

    setTitle(fileNameWithoutExtension);
  };

  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const currentTime = now.toTimeString().slice(0, 5);

  return (
    <div className="add-post-container">
      <h1 className="add-post-title">הוספת מודעה</h1>

      <form
        className="add-post-form"
        onSubmit={handleSubmit}
        dir="rtl"
      >
        <div className="form-group align-file-input">
          <label>הוסף תמונה</label>

          <div className="file-row">
            <button
              type="button"
              className="file-button"
              onClick={() =>
                document.getElementById('imageUpload')?.click()
              }
            >
              בחר קובץ
            </button>

            <input
              type="text"
              readOnly
              value={image ? image.name : 'לא נבחר קובץ'}
              className="file-name-display"
            />

            <input
              id="imageUpload"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleImageChange}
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
            <input
              type="date"
              value={startDate}
              min={today}
              onChange={(event) => setStartDate(event.target.value)}
              required
            />

            <input
              type="time"
              value={startTime}
              min={startDate === today ? currentTime : undefined}
              onChange={(event) => setStartTime(event.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-group-inline">
          <label>תאריך סיום</label>

          <div>
            <input
              type="date"
              value={endDate}
              min={startDate}
              onChange={(event) => setEndDate(event.target.value)}
              required
            />

            <input
              type="time"
              value={endTime}
              min={endDate === startDate ? startTime : undefined}
              onChange={(event) => setEndTime(event.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-group small-field">
          <label>משך תצוגה (בשניות)</label>

          <input
            type="number"
            value={duration}
            min="1"
            onChange={(event) =>
              setDuration(Math.max(1, Number(event.target.value)))
            }
            required
          />
        </div>

        <div className="form-group small-field">
          <label>דירוג</label>

          <select
            value={priority}
            onChange={(event) =>
              setPriority(Number(event.target.value))
            }
          >
            {Array.from(
              { length: maxPriority },
              (_, index) => index + 1
            ).map((number) => (
              <option key={number} value={number}>
                {number}
              </option>
            ))}
          </select>
        </div>

        {errorMessage && (
          <div className="error-message">{errorMessage}</div>
        )}

        <div className="buttons-row">
          <button
            type="button"
            onClick={() => navigate('/manage')}
            className="cancel-button"
          >
            חזרה
          </button>

          <button type="submit" className="submit-button">
            הוספה
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddPost;
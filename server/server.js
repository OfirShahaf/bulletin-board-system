const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const multer = require('multer');

const app = express();
const PORT = 4000;

const dataDirectory = path.join(__dirname, 'data');
const postsFilePath = path.join(dataDirectory, 'posts.json');

if (!fs.existsSync(dataDirectory)) {
  fs.mkdirSync(dataDirectory, { recursive: true });
}

if (!fs.existsSync(postsFilePath)) {
  fs.writeFileSync(postsFilePath, '[]', 'utf8');
}

const imagesDirectory = path.join(
  __dirname,
  'public',
  'images'
);

if (!fs.existsSync(imagesDirectory)) {
  fs.mkdirSync(imagesDirectory, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, imagesDirectory);
  },

  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const baseName = path
      .basename(file.originalname, extension)
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

    const safeBaseName = baseName || 'image';
    const uniqueName = `${Date.now()}-${safeBaseName}${extension}`;

    callback(null, uniqueName);
  }
});

const upload = multer({
  storage,

  limits: {
    fileSize: 10 * 1024 * 1024
  },

  fileFilter: (req, file, callback) => {
    const allowedMimeTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif'
    ];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      callback(
        new Error(
          'ניתן להעלות רק קובצי JPG, PNG, WEBP או GIF'
        )
      );

      return;
    }

    callback(null, true);
  }
});

app.use(cors());
app.use(express.json());

// ==== סטטיים ====
app.use('/images', express.static(path.join(__dirname, 'public', 'images')));

// הגשת React build (לאחר `cd client && npm run build`)
app.use(express.static(path.join(__dirname, '..', 'client', 'build')));

// ===== פונקציה למחיקת מודעות שפג תוקפן =====
function removeExpiredPosts() {
  const filePath = path.join(__dirname, 'data', 'posts.json');

  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) {
      console.error('שגיאה בקריאת הקובץ למחיקת מודעות שפג תוקפן:', err);
      return;
    }

    let posts = JSON.parse(data || '[]');
    const now = new Date();

    const activePosts = posts.filter(post => new Date(post.endDate) > now);

    if (activePosts.length !== posts.length) {
      const reRanked = activePosts
        .sort((a, b) => a.priority - b.priority)
        .map((post, i) => ({ ...post, priority: i + 1 }));

      fs.writeFile(filePath, JSON.stringify(reRanked, null, 2), err => {
        if (err) console.error('שגיאה בשמירה לאחר הסרת מודעות שפגו:', err);
        else console.log('מודעות שפג תוקפן הוסרו והדירוגים עודכנו.');
      });
    }
  });
}

// ניקוי כל דקה
setInterval(removeExpiredPosts, 60_000);

// ===== API =====

// שליפת כל הפוסטים
app.get('/posts', (req, res) => {
  fs.readFile(path.join(__dirname, 'data', 'posts.json'), 'utf8', (err, data) => {
    if (err) {
      console.error('שגיאה בקריאת קובץ הפוסטים:', err);
      return res.status(500).json({ error: 'שגיאה בקריאת הפוסטים' });
    }
    res.json(JSON.parse(data || '[]'));
  });
});

// מודעות פעילות בלבד
app.get('/api/posts/active', (req, res) => {
  fs.readFile(path.join(__dirname, 'data', 'posts.json'), 'utf8', (err, data) => {
    if (err) return res.status(500).json({ error: 'שגיאה בקריאת הפוסטים' });

    const posts = JSON.parse(data || '[]');
    const now = new Date();

    const withTime = (dateStr, timeStr, end = false) => {
      if (!dateStr) return null;
      const t = timeStr && timeStr.length >= 4 ? timeStr : (end ? '23:59' : '00:00');
      const [hh, mm] = t.split(':').map(Number);
      const d = new Date(dateStr);
      d.setHours(hh || 0, mm || 0, 0, 0);
      return d;
    };

    const active = posts
      .filter(p => !p.archived)
      .filter(p => {
        const start = withTime(p.startDate, p.startTime, false);
        const end   = withTime(p.endDate,   p.endTime,   true);
        if (!start && !end) return true;
        if (start && now < start) return false;
        if (end && now > end) return false;
        return true;
      })
      .sort((a, b) => (a.priority ?? 9999) - (b.priority ?? 9999));

    res.json(active);
  });
});

// הוספת פוסט חדש כולל העלאת תמונה
app.post(
  '/save-post',
  upload.single('image'),
  (req, res) => {
    const uploadedFile = req.file;

    if (!uploadedFile) {
      return res.status(400).json({
        error: 'לא התקבל קובץ תמונה'
      });
    }

    const title = String(req.body.title || '').trim();
    const startDate = String(req.body.startDate || '').trim();
    const endDate = String(req.body.endDate || '').trim();
    const duration = Number(req.body.duration);
    const priority = Number(req.body.priority);

    if (
      !title ||
      !startDate ||
      !endDate ||
      !Number.isFinite(duration) ||
      !Number.isFinite(priority)
    ) {
      fs.unlink(uploadedFile.path, () => {});

      return res.status(400).json({
        error: 'נתוני מודעה חסרים או לא תקינים'
      });
    }

    const postsFilePath = path.join(
      __dirname,
      'data',
      'posts.json'
    );

    fs.readFile(postsFilePath, 'utf8', (readError, data) => {
      if (readError) {
        fs.unlink(uploadedFile.path, () => {});

        return res.status(500).json({
          error: 'שגיאה בקריאת קובץ המודעות'
        });
      }

      let posts;

      try {
        posts = JSON.parse(data || '[]');
      } catch {
        fs.unlink(uploadedFile.path, () => {});

        return res.status(500).json({
          error: 'קובץ המודעות אינו בפורמט תקין'
        });
      }

      const duplicate = posts.some(
        (post) => post.title === title
      );

      if (duplicate) {
        fs.unlink(uploadedFile.path, () => {});

        return res.status(400).json({
          error: 'מודעה עם כותרת זו כבר קיימת'
        });
      }

      const normalizedPriority = Math.max(
        1,
        Math.min(priority, posts.filter((post) => !post.archived).length + 1)
      );

      posts = posts.map((post) => {
        if (
          !post.archived &&
          Number(post.priority) >= normalizedPriority
        ) {
          return {
            ...post,
            priority: Number(post.priority) + 1
          };
        }

        return post;
      });

      const newPost = {
        title,
        image: `/images/${uploadedFile.filename}`,
        startDate,
        endDate,
        duration: Math.max(1, duration),
        priority: normalizedPriority,
        archived: false
      };

      posts.push(newPost);

      const activePosts = posts
        .filter((post) => !post.archived)
        .sort(
          (firstPost, secondPost) =>
            Number(firstPost.priority) -
            Number(secondPost.priority)
        )
        .map((post, index) => ({
          ...post,
          priority: index + 1
        }));

      const archivedPosts = posts.filter(
        (post) => post.archived
      );

      const updatedPosts = [
        ...activePosts,
        ...archivedPosts
      ];

      fs.writeFile(
        postsFilePath,
        JSON.stringify(updatedPosts, null, 2),
        (writeError) => {
          if (writeError) {
            fs.unlink(uploadedFile.path, () => {});

            return res.status(500).json({
              error: 'שגיאה בשמירת המודעה'
            });
          }

          res.status(201).json({
            message: 'המודעה והתמונה נשמרו בהצלחה',
            post: newPost
          });
        }
      );
    });
  }
);

// עריכת פוסט קיים
app.put('/posts/:title', (req, res) => {
  const originalTitle = decodeURIComponent(req.params.title);
  const updatedPost = req.body;

  if (!updatedPost || !updatedPost.title) {
    return res.status(400).json({ error: 'נתונים לא תקינים' });
  }

  fs.readFile(path.join(__dirname, 'data', 'posts.json'), 'utf8', (err, data) => {
    if (err) return res.status(500).json({ error: 'שגיאה בקריאת קובץ הפוסטים' });

    let posts = JSON.parse(data || '[]');
    const existingPost = posts.find(p => p.title === originalTitle);
    if (!existingPost) return res.status(404).json({ error: 'המודעה לא נמצאה' });

    posts = posts.filter(p => p.title !== originalTitle);

    const originalPriority = existingPost.priority;
    const newPriority = updatedPost.priority;

    if (originalPriority !== newPriority) {
      posts = posts.map(post => {
        if (originalPriority < newPriority && post.priority > originalPriority && post.priority <= newPriority) {
          return { ...post, priority: post.priority - 1 };
        } else if (originalPriority > newPriority && post.priority >= newPriority && post.priority < originalPriority) {
          return { ...post, priority: post.priority + 1 };
        }
        return post;
      });
    }

    const newPost = { ...existingPost, ...updatedPost };

    posts.push(newPost);
    posts.sort((a, b) => a.priority - b.priority);
    posts = posts.map((p, i) => ({ ...p, priority: i + 1 }));

    fs.writeFile(path.join(__dirname, 'data', 'posts.json'), JSON.stringify(posts, null, 2), err => {
      if (err) return res.status(500).json({ error: 'שגיאה בשמירת השינויים' });
      res.json({ message: 'המודעה עודכנה בהצלחה' });
    });
  });
});

// מחיקת פוסטים
app.post('/delete', (req, res) => {
  const { titles } = req.body;

  if (!Array.isArray(titles)) {
    return res.status(400).json({ error: 'פורמט נתונים שגוי' });
  }

  fs.readFile(path.join(__dirname, 'data', 'posts.json'), 'utf8', (err, data) => {
    if (err) return res.status(500).json({ error: 'שגיאה בקריאת הקובץ' });

    let posts = JSON.parse(data || '[]');
    const remaining = posts.filter(post => !titles.includes(post.title));

    const reRanked = remaining
      .sort((a, b) => a.priority - b.priority)
      .map((post, i) => ({ ...post, priority: i + 1 }));

    fs.writeFile(path.join(__dirname, 'data', 'posts.json'), JSON.stringify(reRanked, null, 2), err => {
      if (err) return res.status(500).json({ error: 'שגיאה בשמירת הקובץ' });
      res.json({ message: 'מודעות נמחקו בהצלחה' });
    });
  });
});

// העברה לארכיון
app.put('/archive/:title', (req, res) => {
  const title = decodeURIComponent(req.params.title);

  fs.readFile(path.join(__dirname, 'data', 'posts.json'), 'utf8', (err, data) => {
    if (err) return res.status(500).json({ error: 'שגיאה בקריאת הפוסטים' });

    let posts = JSON.parse(data || '[]');
    const postIndex = posts.findIndex(p => p.title === title);

    if (postIndex === -1) return res.status(404).json({ error: 'מודעה לא נמצאה' });

    posts[postIndex].archived = true;

    fs.writeFile(path.join(__dirname, 'data', 'posts.json'), JSON.stringify(posts, null, 2), err => {
      if (err) return res.status(500).json({ error: 'שגיאה בשמירה' });
      res.json({ message: 'המודעה הועברה לארכיון' });
    });
  });
});

// שליפת מודעות מהארכיון
app.get('/archive', (req, res) => {
  fs.readFile(path.join(__dirname, 'data', 'posts.json'), 'utf8', (err, data) => {
    if (err) return res.status(500).json({ error: 'שגיאה בקריאת קובץ הפוסטים' });

    let posts = JSON.parse(data || '[]');
    const archived = posts.filter(p => p.archived === true);
    res.json(archived);
  });
});

// שליפת מודעה ספציפית מהארכיון
app.get('/archive/:title', (req, res) => {
  const title = decodeURIComponent(req.params.title);

  fs.readFile(path.join(__dirname, 'data', 'posts.json'), 'utf8', (err, data) => {
    if (err) return res.status(500).json({ error: 'שגיאה בקריאת הפוסטים' });

    const posts = JSON.parse(data || '[]');
    const post = posts.find(p => p.title === title && p.archived === true);

    if (!post) return res.status(404).json({ error: 'מודעה לא נמצאה' });

    res.json(post);
  });
});

// שחזור מודעה מהארכיון
app.put('/restore/:title', (req, res) => {
  const title = decodeURIComponent(req.params.title);
  const updatedData = req.body;

  fs.readFile(path.join(__dirname, 'data', 'posts.json'), 'utf8', (err, data) => {
    if (err) return res.status(500).json({ error: 'שגיאה בקריאת הפוסטים' });

    let posts = JSON.parse(data || '[]');
    const index = posts.findIndex(p => p.title === title && p.archived === true);

    if (index === -1) return res.status(404).json({ error: 'מודעה לא נמצאה בארכיון' });

    posts = posts.map(post => {
      if (post.priority >= updatedData.priority) {
        return { ...post, priority: post.priority + 1 };
      }
      return post;
    });

    posts[index] = {
      ...posts[index],
      ...updatedData,
      image: updatedData.image.startsWith('/images/') ? updatedData.image : `/images/${updatedData.image}`,
      archived: false
    };

    posts.sort((a, b) => a.priority - b.priority);
    posts = posts.map((p, i) => ({ ...p, priority: i + 1 }));

    fs.writeFile(path.join(__dirname, 'data', 'posts.json'), JSON.stringify(posts, null, 2), err => {
      if (err) return res.status(500).json({ error: 'שגיאה בשמירת המודעות' });
      res.json({ message: 'מודעה שוחזרה בהצלחה' });
    });
  });
});

// מחיקת מודעה מהארכיון
app.delete('/archive/:title', (req, res) => {
  const title = decodeURIComponent(req.params.title);

  fs.readFile(path.join(__dirname, 'data', 'posts.json'), 'utf8', (err, data) => {
    if (err) {
      console.error('שגיאה בקריאת הקובץ:', err);
      return res.status(500).json({ message: 'שגיאה בשרת' });
    }

    let posts;
    try { posts = JSON.parse(data || '[]'); }
    catch (parseErr) {
      console.error('שגיאה בניתוח הקובץ:', parseErr);
      return res.status(500).json({ message: 'שגיאה בפורמט הקובץ' });
    }

    const filteredPosts = posts.filter(p => p.title !== title);

    if (filteredPosts.length === posts.length) {
      return res.status(404).json({ message: 'מודעה לא נמצאה' });
    }

    fs.writeFile(path.join(__dirname, 'data', 'posts.json'), JSON.stringify(filteredPosts, null, 2), (writeErr) => {
      if (writeErr) {
        console.error('שגיאה בכתיבת הקובץ:', writeErr);
        return res.status(500).json({ message: 'שגיאה בשמירה' });
      }
      res.status(200).json({ message: 'המודעה נמחקה מהארכיון בהצלחה' });
    });
  });
});

// טיפול בשגיאות העלאת קבצים
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        error: 'קובץ התמונה גדול מדי. הגודל המרבי הוא 10MB.'
      });
    }

    return res.status(400).json({
      error: `שגיאה בהעלאת הקובץ: ${error.message}`
    });
  }

  if (error) {
    console.error('שגיאת שרת:', error);

    return res.status(400).json({
      error: error.message || 'שגיאה בהעלאת התמונה'
    });
  }

  next();
});

// ===== CATCH-ALL בטוח ל-Express 5 =====
// רץ רק על GET, ומדלג על נתיבי ה-API/תמונות כדי לא להחזיר HTML לבקשות JSON
app.use((req, res, next) => {
  if (req.method !== 'GET') return next();
  const p = req.path || '';
  if (
    p.startsWith('/api') ||
    p.startsWith('/posts') ||
    p.startsWith('/archive') ||
    p.startsWith('/restore') ||
    p.startsWith('/delete') ||
    p.startsWith('/save-post') ||
    p.startsWith('/images')
  ) {
    return next();
  }
  res.sendFile(path.join(__dirname, 'client', 'build', 'index.html'));
});

// ==== הפעלת השרת (נגיש לכל מחשב ברשת) ====
app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Server running on: http://0.0.0.0:${PORT}`);
});

























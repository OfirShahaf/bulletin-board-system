const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const router = express.Router();

// הגדרת מיקום שמירת קבצי תמונה
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../public/images'));
  },
  filename: (req, file, cb) => {
    const filename = Date.now() + '-' + file.originalname;
    cb(null, filename);
  }
});

const upload = multer({ storage });

// שליפת המודעות הקיימות
router.get('/', (req, res) => {
  const dataPath = path.join(__dirname, '../data/posts.json');
  const data = fs.readFileSync(dataPath);
  res.json(JSON.parse(data));
});

// יצירת מודעה חדשה כולל תמונה
router.post('/', upload.single('image'), (req, res) => {
  const dataPath = path.join(__dirname, '../data/posts.json');
  const posts = JSON.parse(fs.readFileSync(dataPath));

  const { title, startDate, endDate, duration, priority } = req.body;
  const imageUrl = `http://${req.hostname}:4000/images/${req.file.filename}`;

  const newPost = {
    title,
    image: imageUrl,
    startDate,
    endDate,
    duration: parseInt(duration),
    priority: parseInt(priority)
  };

  posts.push(newPost);
  fs.writeFileSync(dataPath, JSON.stringify(posts, null, 2));

  res.status(201).json({ message: 'Post added successfully', post: newPost });
});

module.exports = router;

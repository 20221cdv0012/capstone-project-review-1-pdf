const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const sqlite3 = require('sqlite3').verbose();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const db = new sqlite3.Database('./data.db');

const UPLOAD_DIR = path.join(__dirname, 'public', 'uploads');
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => cb(null, uuidv4() + path.extname(file.originalname))
});
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } }); // 50MB

// Serve front-end
app.use('/', express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(UPLOAD_DIR));
app.use('/assets', express.static(path.join(__dirname, 'public', 'assets')));

// API: get courses
app.get('/api/courses', (req, res) => {
  db.all('SELECT * FROM courses', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// API: upload file (pdf or video), optional course_slug
app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file' });
  const { originalname, filename } = req.file;
  const { type = 'other', course_slug = null } = req.body;
  const date = new Date().toISOString();
  db.run(`INSERT INTO uploads(filename,originalname,type,course_slug,date) VALUES (?,?,?,?,?)`,
    [filename, originalname, type, course_slug, date], function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true, id: this.lastID, url: `/uploads/${filename}` });
    });
});

// API: list uploads
app.get('/api/uploads', (req, res) => {
  db.all('SELECT * FROM uploads ORDER BY date DESC LIMIT 200', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// API: forum post
app.post('/api/forum', (req, res) => {
  const { name = 'Anonymous', message } = req.body;
  if (!message) return res.status(400).json({ error: 'Message required' });
  const date = new Date().toISOString();
  db.run(`INSERT INTO forum(name,message,date) VALUES (?,?,?)`, [name, message, date], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, id: this.lastID });
  });
});

// API: get forum
app.get('/api/forum', (req, res) => {
  db.all('SELECT * FROM forum ORDER BY date DESC LIMIT 200', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// API: progress (update)
app.post('/api/progress', (req, res) => {
  const { user_name = 'guest', course_slug, percent = 0 } = req.body;
  if (!course_slug) return res.status(400).json({ error: 'course_slug required' });
  const date = new Date().toISOString();
  db.run(`INSERT INTO progress(user_name,course_slug,percent,date) VALUES (?,?,?,?)`, [user_name, course_slug, percent, date], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    // award a simple badge if percent >= 100
    if (percent >= 100) {
      db.run(`INSERT INTO badges(user_name,badge,date) VALUES (?,?,?)`, [user_name, `Completed ${course_slug}`, date]);
    }
    res.json({ success: true });
  });
});

// API: get progress & badges
app.get('/api/profile/:user', (req, res) => {
  const user = req.params.user;
  db.all(`SELECT * FROM progress WHERE user_name=? ORDER BY date DESC`, [user], (err, progress) => {
    if (err) return res.status(500).json({ error: err.message });
    db.all(`SELECT * FROM badges WHERE user_name=? ORDER BY date DESC`, [user], (err2, badges) => {
      if (err2) return res.status(500).json({ error: err2.message });
      res.json({ progress, badges });
    });
  });
});

// API: mentors list & request (mock)
app.get('/api/mentors', (req, res) => {
  db.all('SELECT * FROM mentors', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});
app.post('/api/mentor-request', (req, res) => {
  const { name, mentorId } = req.body;
  // In production we'd store & notify; here we mock
  console.log(`Mentor request from ${name} for mentor ${mentorId}`);
  res.json({ success: true, message: 'Request received. Mentor will contact you (mock).' });
});

// API: career guidance (simple rule-based)
app.get('/api/career', (req, res) => {
  // Accept query ?completed=maths,physics,python
  const completed = (req.query.completed || '').split(',').map(s => s.trim()).filter(Boolean);
  const suggestions = new Set();

  if (completed.includes('python') || completed.includes('java') || completed.includes('cpp')) {
    suggestions.add('Software Developer / Programmer');
    suggestions.add('Freelance Coding / Online Tutor');
  }
  if (completed.includes('maths') && completed.includes('physics')) {
    suggestions.add('Engineering (B.Tech) / Research');
  }
  if (completed.includes('biology')) {
    suggestions.add('Health Sciences / Agriculture / Lab Technician');
  }
  if (completed.includes('hindi') || completed.includes('english')) {
    suggestions.add('Content Writing / Teaching / Civil Services (prep)');
  }
  if (suggestions.size === 0) {
    suggestions.add('Explore vocational training (e.g., ITI), community learning groups, or basic digital skills.');
  }
  res.json({ completed, suggestions: Array.from(suggestions) });
});

// Fallback
app.use((req,res)=>res.status(404).send('Not found.'));

// Start
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server started on http://localhost:${PORT}`));

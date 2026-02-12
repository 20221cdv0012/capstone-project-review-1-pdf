const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./data.db');

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE,
    title TEXT,
    category TEXT,
    lang TEXT,
    thumbnail TEXT,
    description TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS uploads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT,
    originalname TEXT,
    type TEXT,
    course_slug TEXT,
    date TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS forum (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    message TEXT,
    date TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_name TEXT,
    course_slug TEXT,
    percent INTEGER,
    date TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS badges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_name TEXT,
    badge TEXT,
    date TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS mentors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    subject TEXT,
    contact TEXT,
    bio TEXT
  )`);

  // Seed sample courses
  const courses = [
    ['maths','Mathematics','school','en','/assets/math.jpg','Basic to advanced maths'],
    ['physics','Physics','school','en','/assets/physics.jpg','Concepts & problem solving'],
    ['chemistry','Chemistry','school','en','/assets/chem.jpg','Reactions & equations'],
    ['biology','Biology','school','en','/assets/bio.jpg','Life sciences'],
    ['hindi','Hindi','Language','hi','/assets/hindi.jpg','Hindi language lessons'],
    ['telugu','Telugu','Language','te','/assets/telugu.jpg','Telugu basics'],
    ['java','Java','programming','en','/assets/java.jpg','Core Java concepts'],
    ['python','Python','programming','en','/assets/python.jpg','Python for all'],
    ['cpp','C++','programming','en','/assets/cpp.jpg','C++ & DSA'],
    ['html','HTML','programming','en','/assets/html.jpg','Web structure'],
    ['css','CSS','programming','en','/assets/css.jpg','Styling websites'],
    ['js','JavaScript','programming','en','/assets/js.jpg','Interactive web coding']
  ];

  const stmt = db.prepare(`INSERT OR IGNORE INTO courses(slug,title,category,lang,thumbnail,description) VALUES (?,?,?,?,?,?)`);
  courses.forEach(c => stmt.run(...c));
  stmt.finalize();

  // Seed mentors
  const mentors = [
    ['Suresh','Maths','suresh@example.com','Experienced school teacher — weekly doubt sessions'],
    ['Meera','Physics','meera@example.com','College lecturer — practical approach'],
    ['Ramesh','Python','ramesh@example.com','Software engineer — coding mentor']
  ];
  const mstmt = db.prepare(`INSERT OR IGNORE INTO mentors(name,subject,contact,bio) VALUES (?,?,?,?)`);
  mentors.forEach(m => mstmt.run(...m));
  mstmt.finalize();

  console.log('DB initialized with sample courses & mentors.');
  db.close();
});

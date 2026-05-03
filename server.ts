import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import Database from 'better-sqlite3';
import cors from 'cors';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database('tuition.db');

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    rate INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    UNIQUE(student_id, date),
    FOREIGN KEY(student_id) REFERENCES students(id)
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API Routes
  app.get('/api/students', (req, res) => {
    const students = db.prepare('SELECT * FROM students').all();
    res.json(students);
  });

  app.post('/api/students', (req, res) => {
    const { name, rate } = req.body;
    const info = db.prepare('INSERT INTO students (name, rate) VALUES (?, ?)').run(name, rate);
    res.json({ id: info.lastInsertRowid, name, rate });
  });

  app.delete('/api/students/:id', (req, res) => {
    const { id } = req.params;
    db.prepare('DELETE FROM attendance WHERE student_id = ?').run(id);
    db.prepare('DELETE FROM students WHERE id = ?').run(id);
    res.json({ success: true });
  });

  app.get('/api/attendance/:student_id', (req, res) => {
    const { student_id } = req.params;
    const { month } = req.query; // YYYY-MM
    const records = db.prepare('SELECT date FROM attendance WHERE student_id = ? AND date LIKE ?')
      .all(student_id, `${month}%`);
    res.json(records.map((r: any) => r.date));
  });

  app.post('/api/attendance/toggle', (req, res) => {
    const { student_id, date } = req.body;
    const existing = db.prepare('SELECT id FROM attendance WHERE student_id = ? AND date = ?')
      .get(student_id, date);

    if (existing) {
      db.prepare('DELETE FROM attendance WHERE student_id = ? AND date = ?').run(student_id, date);
      res.json({ status: 'removed' });
    } else {
      db.prepare('INSERT INTO attendance (student_id, date) VALUES (?, ?)').run(student_id, date);
      res.json({ status: 'added' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

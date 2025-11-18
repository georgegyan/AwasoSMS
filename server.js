const express = require('express');
const path = require('path');
const db = require('./db');
const app = express();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

// Home - Show all students
app.get('/', (req, res) => {
  db.query('SELECT * FROM students', (err, results) => {
    if (err) {
      console.error(err);
      res.send('Error fetching student data.');
    } else {
      res.render('index', { students: results });
    }
  });
});

// Add new student (GET form)
app.get('/add', (req, res) => {
  res.render('add_student');
});

// Add new student (POST form)
app.post('/add', (req, res) => {
  const { full_name, class_name, age, gender } = req.body;

  if (!full_name || !class_name || !age || !gender) {
    return res.send('❌ All fields are required.');
  }

  const sql = 'INSERT INTO students (full_name, class_name, age, gender) VALUES (?, ?, ?, ?)';
  db.query(sql, [full_name, class_name, age, gender], (err) => {
    if (err) {
      console.error(err);
      res.send('Error saving student.');
    } else {
      console.log('✅ Student added successfully!');
      res.redirect('/');
    }
  });
});

// Edit student (GET form)
app.get('/edit/:id', (req, res) => {
  const studentId = req.params.id;
  db.query('SELECT * FROM students WHERE id = ?', [studentId], (err, results) => {
    if (err) {
      console.error(err);
      res.send('Error fetching student.');
    } else if (results.length === 0) {
      res.send('❌ Student not found.');
    } else {
      res.render('edit_student', { student: results[0] });
    }
  });
});

// Edit student (POST form)
app.post('/edit/:id', (req, res) => {
  const studentId = req.params.id;
  const { full_name, class_name, age, gender } = req.body;

  const sql = 'UPDATE students SET full_name=?, class_name=?, age=?, gender=? WHERE id=?';
  db.query(sql, [full_name, class_name, age, gender, studentId], (err) => {
    if (err) {
      console.error(err);
      res.send('Error updating student.');
    } else {
      console.log('✏️ Student updated successfully!');
      res.redirect('/');
    }
  });
});

// Delete student
app.get('/delete/:id', (req, res) => {
  const studentId = req.params.id;
  db.query('DELETE FROM students WHERE id = ?', [studentId], (err) => {
    if (err) {
      console.error(err);
      res.send('Error deleting student.');
    } else {
      console.log('🗑️ Student deleted successfully!');
      res.redirect('/');
    }
  });
});

// Start server
app.listen(3000, () => {
  console.log('🚀 Server running on http://localhost:3000');
});

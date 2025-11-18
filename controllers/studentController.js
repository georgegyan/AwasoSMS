const db = require('../config/db');

// Get all students
exports.getAllStudents = (req, res) => {
  db.query('SELECT * FROM students', (err, results) => {
    if (err) {
      console.error(err);
      return res.send('Error fetching students.');
    }
    res.render('admin/student_list', { students: results });
  });
};

// Show add student form
exports.showAddForm = (req, res) => {
  res.render('admin/add_student');
};

// Add new student
exports.addStudent = (req, res) => {
  const { full_name, class_name, age, gender } = req.body;
  db.query(
    'INSERT INTO students (full_name, class_name, age, gender) VALUES (?, ?, ?, ?)',
    [full_name, class_name, age, gender],
    (err) => {
      if (err) console.error(err);
      res.redirect('/admin/students');
    }
  );
};

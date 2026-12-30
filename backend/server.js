const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// Dashboard summary counts
app.get('/api/dashboard', async (req, res) => {
  try {
    const [[counts]] = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM students) AS total_students,
        (SELECT COUNT(*) FROM courses) AS total_courses,
        (SELECT COUNT(*) FROM sections) AS total_sections,
        (SELECT COUNT(*) FROM attendance) AS total_attendance,
        (SELECT COUNT(*) FROM attendance WHERE status = 'Present') AS present_count,
        (SELECT COUNT(*) FROM attendance WHERE status = 'Absent') AS absent_count,
        (SELECT COUNT(*) FROM attendance WHERE status IN ('Late', 'Leave')) AS other_count
    `);
    res.json(counts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load dashboard stats.' });
  }
});

// Dropdown metadata
app.get('/api/meta', async (req, res) => {
  try {
    const [students] = await pool.query('SELECT student_id, reg_no, full_name FROM students ORDER BY full_name');
    const [courses] = await pool.query('SELECT course_id, course_code, course_name FROM courses ORDER BY course_code');
    const [sections] = await pool.query('SELECT section_id, section_code, department, semester FROM sections ORDER BY section_code');
    res.json({ students, courses, sections });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load metadata.' });
  }
});

// --- STUDENTS CRUD ---
app.get('/api/students', async (req, res) => {
  const { search = '' } = req.query;
  try {
    const like = `%${search.trim()}%`;
    const [rows] = await pool.query(
      `SELECT s.student_id, s.reg_no, s.full_name, s.email, s.section_id, sec.section_code
       FROM students s
       JOIN sections sec ON s.section_id = sec.section_id
       WHERE ? = '%%' OR s.reg_no LIKE ? OR s.full_name LIKE ? OR sec.section_code LIKE ?
       ORDER BY s.student_id DESC`,
      [like, like, like, like]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load students.' });
  }
});

app.post('/api/students', async (req, res) => {
  const { reg_no, full_name, email, section_id } = req.body;
  if (!reg_no || !full_name || !email || !section_id) {
    return res.status(400).json({ error: 'All student fields are required.' });
  }
  try {
    const [result] = await pool.query(
      'INSERT INTO students (reg_no, full_name, email, section_id) VALUES (?, ?, ?, ?)',
      [reg_no.trim(), full_name.trim(), email.trim(), Number(section_id)]
    );
    res.status(201).json({ id: result.insertId, message: 'Student added.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Reg No or Email already exists.' });
    console.error(err);
    res.status(500).json({ error: 'Failed to add student.' });
  }
});

app.put('/api/students/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { reg_no, full_name, email, section_id } = req.body;
  if (!reg_no || !full_name || !email || !section_id) {
    return res.status(400).json({ error: 'All student fields are required.' });
  }
  try {
    const [result] = await pool.query(
      'UPDATE students SET reg_no = ?, full_name = ?, email = ?, section_id = ? WHERE student_id = ?',
      [reg_no.trim(), full_name.trim(), email.trim(), Number(section_id), id]
    );
    if (!result.affectedRows) return res.status(404).json({ error: 'Student not found.' });
    res.json({ message: 'Student updated.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Reg No or Email already exists.' });
    console.error(err);
    res.status(500).json({ error: 'Failed to update student.' });
  }
});

app.delete('/api/students/:id', async (req, res) => {
  const id = Number(req.params.id);
  try {
    const [result] = await pool.query('DELETE FROM students WHERE student_id = ?', [id]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Student not found.' });
    res.json({ message: 'Student deleted.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete student.' });
  }
});

// --- COURSES CRUD ---
app.get('/api/courses', async (req, res) => {
  const { search = '' } = req.query;
  try {
    const like = `%${search.trim()}%`;
    const [rows] = await pool.query(
      `SELECT course_id, course_code, course_name, credit_hours
       FROM courses
       WHERE ? = '%%' OR course_code LIKE ? OR course_name LIKE ?
       ORDER BY course_id DESC`,
      [like, like, like]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load courses.' });
  }
});

app.post('/api/courses', async (req, res) => {
  const { course_code, course_name, credit_hours } = req.body;
  if (!course_code || !course_name || !credit_hours) {
    return res.status(400).json({ error: 'All course fields are required.' });
  }
  try {
    const [result] = await pool.query(
      'INSERT INTO courses (course_code, course_name, credit_hours) VALUES (?, ?, ?)',
      [course_code.trim(), course_name.trim(), Number(credit_hours)]
    );
    res.status(201).json({ id: result.insertId, message: 'Course added.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Course code already exists.' });
    console.error(err);
    res.status(500).json({ error: 'Failed to add course.' });
  }
});

app.put('/api/courses/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { course_code, course_name, credit_hours } = req.body;
  if (!course_code || !course_name || !credit_hours) {
    return res.status(400).json({ error: 'All course fields are required.' });
  }
  try {
    const [result] = await pool.query(
      'UPDATE courses SET course_code = ?, course_name = ?, credit_hours = ? WHERE course_id = ?',
      [course_code.trim(), course_name.trim(), Number(credit_hours), id]
    );
    if (!result.affectedRows) return res.status(404).json({ error: 'Course not found.' });
    res.json({ message: 'Course updated.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Course code already exists.' });
    console.error(err);
    res.status(500).json({ error: 'Failed to update course.' });
  }
});

app.delete('/api/courses/:id', async (req, res) => {
  const id = Number(req.params.id);
  try {
    const [result] = await pool.query('DELETE FROM courses WHERE course_id = ?', [id]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Course not found.' });
    res.json({ message: 'Course deleted.' });
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ error: 'Cannot delete course while attendance records reference it.' });
    }
    console.error(err);
    res.status(500).json({ error: 'Failed to delete course.' });
  }
});

// --- ATTENDANCE CRUD (JOIN) ---
app.get('/api/attendance', async (req, res) => {
  const { search = '', status = '', course_id = '' } = req.query;
  const conditions = [];
  const params = [];

  if (search.trim()) {
    conditions.push('(s.full_name LIKE ? OR s.reg_no LIKE ? OR c.course_name LIKE ?)');
    const term = `%${search.trim()}%`;
    params.push(term, term, term);
  }
  if (status) {
    conditions.push('a.status = ?');
    params.push(status);
  }
  if (course_id) {
    conditions.push('a.course_id = ?');
    params.push(Number(course_id));
  }

  const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  try {
    const [rows] = await pool.query(
      `SELECT
         a.attendance_id, a.student_id, a.course_id,
         DATE_FORMAT(a.attendance_date, '%Y-%m-%d') AS attendance_date,
         a.status, a.remarks,
         s.reg_no, s.full_name, sec.section_code,
         c.course_code, c.course_name
       FROM attendance a
       JOIN students s ON a.student_id = s.student_id
       JOIN sections sec ON s.section_id = sec.section_id
       JOIN courses c ON a.course_id = c.course_id
       ${whereSql}
       ORDER BY a.attendance_date DESC, a.attendance_id DESC`,
      params
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch attendance.' });
  }
});

app.post('/api/attendance', async (req, res) => {
  const { student_id, course_id, attendance_date, status, remarks } = req.body;
  if (!student_id || !course_id || !attendance_date || !status) {
    return res.status(400).json({ error: 'Student, course, date, and status are required.' });
  }
  try {
    const [result] = await pool.query(
      'INSERT INTO attendance (student_id, course_id, attendance_date, status, remarks) VALUES (?, ?, ?, ?, ?)',
      [Number(student_id), Number(course_id), attendance_date, status, remarks || null]
    );
    res.status(201).json({ id: result.insertId, message: 'Attendance recorded.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Attendance already exists for this student, course, and date.' });
    }
    console.error(err);
    res.status(500).json({ error: 'Failed to record attendance.' });
  }
});

app.put('/api/attendance/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { student_id, course_id, attendance_date, status, remarks } = req.body;
  if (!student_id || !course_id || !attendance_date || !status) {
    return res.status(400).json({ error: 'All required fields must be filled.' });
  }
  try {
    const [result] = await pool.query(
      `UPDATE attendance
       SET student_id = ?, course_id = ?, attendance_date = ?, status = ?, remarks = ?
       WHERE attendance_id = ?`,
      [Number(student_id), Number(course_id), attendance_date, status, remarks || null, id]
    );
    if (!result.affectedRows) return res.status(404).json({ error: 'Record not found.' });
    res.json({ message: 'Attendance updated.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Duplicate attendance entry.' });
    console.error(err);
    res.status(500).json({ error: 'Failed to update attendance.' });
  }
});

app.delete('/api/attendance/:id', async (req, res) => {
  const id = Number(req.params.id);
  try {
    const [result] = await pool.query('DELETE FROM attendance WHERE attendance_id = ?', [id]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Record not found.' });
    res.json({ message: 'Attendance deleted.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete attendance.' });
  }
});

app.get('/api/sections', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT section_id, section_code, department, semester FROM sections ORDER BY section_code ASC'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Database error loading sections.' });
  }
});

app.post('/api/sections', async (req, res) => {
  const { section_code, department, semester } = req.body;
  if (!section_code || !department || !Number.isInteger(semester) || semester < 1 || semester > 8) {
    return res.status(400).json({ error: 'Valid section_code, department, and semester (1-8) are required.' });
  }
  try {
    const [result] = await pool.query(
      'INSERT INTO sections (section_code, department, semester) VALUES (?, ?, ?)',
      [section_code, department, semester]
    );
    res.status(201).json({ section_id: result.insertId, section_code, department, semester });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Section code already exists.' });
    }
    res.status(500).json({ error: 'Failed to create section.' });
  }
});

app.put('/api/sections/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { section_code, department, semester } = req.body;
  if (!Number.isInteger(id) || !section_code || !department || !Number.isInteger(semester) || semester < 1 || semester > 8) {
    return res.status(400).json({ error: 'Invalid section payload.' });
  }
  try {
    const [result] = await pool.query(
      'UPDATE sections SET section_code = ?, department = ?, semester = ? WHERE section_id = ?',
      [section_code, department, semester, id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Section not found.' });
    res.json({ section_id: id, section_code, department, semester });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Section code already exists.' });
    }
    res.status(500).json({ error: 'Failed to update section.' });
  }
});

app.delete('/api/sections/:id', async (req, res) => {
  const id = Number(req.params.id);
  try {
    const [result] = await pool.query('DELETE FROM sections WHERE section_id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Section not found.' });
    res.json({ deleted: true });
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ error: 'Cannot delete section because students are assigned to it.' });
    }
    res.status(500).json({ error: 'Failed to delete section.' });
  }
});

const PORT = Number(process.env.PORT || 5000);
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
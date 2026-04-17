const db = require('../config/db');

const createExam = async (req, res) => {
  try {
    const { title, description, duration_minutes, total_marks, pass_marks, start_time, end_time, proctoring_enabled, randomize_questions, show_result_immediately, status = 'draft' } = req.body;
    
    // Format "YYYY-MM-DDTHH:mm" to "YYYY-MM-DD HH:mm:00" for MySQL
    const formatTime = (timeStr) => timeStr ? timeStr.replace('T', ' ') + ':00' : null;
    const sTime = formatTime(start_time);
    const eTime = formatTime(end_time);

    const [result] = await db.query(
      `INSERT INTO exams (title, description, duration_minutes, total_marks, pass_marks, start_time, end_time, proctoring_enabled, randomize_questions, show_result_immediately, status, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, description, duration_minutes, total_marks, pass_marks, sTime, eTime, proctoring_enabled ?? true, randomize_questions ?? true, show_result_immediately ?? true, status, req.user.id]
    );
    res.status(201).json({ message: 'Exam created successfully', id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getExams = async (req, res) => {
  try {
    let query = `SELECT e.*, u.name as created_by_name FROM exams e JOIN users u ON e.created_by = u.id`;
    const params = [];
    if (req.user.role === 'examiner') { query += ' WHERE e.created_by = ?'; params.push(req.user.id); }
    else if (req.user.role === 'student') { query += ' WHERE e.status IN ("scheduled","active")'; }
    query += ' ORDER BY e.created_at DESC';
    const [exams] = await db.query(query, params);
    res.json(exams);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getExamById = async (req, res) => {
  try {
    const [exams] = await db.query(`SELECT e.*, u.name as created_by_name FROM exams e JOIN users u ON e.created_by = u.id WHERE e.id = ?`, [req.params.id]);
    if (exams.length === 0) return res.status(404).json({ message: 'Exam not found' });
    const [questions] = await db.query('SELECT * FROM questions WHERE exam_id = ? ORDER BY order_no', [req.params.id]);
    for (let q of questions) {
      const [options] = await db.query('SELECT * FROM options WHERE question_id = ?', [q.id]);
      q.options = options;
    }
    res.json({ ...exams[0], questions });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const updateExam = async (req, res) => {
  try {
    const { title, description, duration_minutes, total_marks, pass_marks, start_time, end_time, status } = req.body;

    // Safely convert any date value to MySQL DATETIME string or null
    const toMysqlDate = (val) => {
      if (!val) return null;
      // If already a "YYYY-MM-DD HH:mm" style string from the create form
      if (typeof val === 'string' && val.includes('T')) return val.replace('T', ' ').substring(0, 19);
      // If it's a JS Date object (from DB round-trip)
      if (val instanceof Date) return val.toISOString().replace('T', ' ').substring(0, 19);
      // Already a plain string like "2026-04-15 11:41:00"
      return val;
    };

    await db.query(
      `UPDATE exams SET title=?, description=?, duration_minutes=?, total_marks=?, pass_marks=?, start_time=?, end_time=?, status=? WHERE id=?`,
      [title, description, duration_minutes, total_marks, pass_marks, toMysqlDate(start_time), toMysqlDate(end_time), status, req.params.id]);
    res.json({ message: 'Exam updated' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const deleteExam = async (req, res) => {
  try {
    await db.query('DELETE FROM exams WHERE id = ?', [req.params.id]);
    res.json({ message: 'Exam deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const addQuestion = async (req, res) => {
  try {
    const { question_text, question_type, marks, options, order_no } = req.body;
    const [qResult] = await db.query(
      `INSERT INTO questions (exam_id, question_text, question_type, marks, order_no) VALUES (?,?,?,?,?)`,
      [req.params.id, question_text, question_type, marks, order_no]);
    if (options && options.length > 0) {
      for (const opt of options) {
        await db.query('INSERT INTO options (question_id, option_text, is_correct) VALUES (?,?,?)', [qResult.insertId, opt.text, opt.is_correct]);
      }
    }
    res.status(201).json({ message: 'Question added', id: qResult.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const deleteQuestion = async (req, res) => {
  try {
    await db.query('DELETE FROM questions WHERE id = ?', [req.params.questionId]);
    res.json({ message: 'Question deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const startAttempt = async (req, res) => {
  try {
    const [existing] = await db.query('SELECT * FROM exam_attempts WHERE exam_id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (existing.length > 0 && existing[0].status !== 'in_progress') return res.status(400).json({ message: 'Already attempted this exam' });
    if (existing.length > 0) return res.json({ attemptId: existing[0].id, message: 'Resuming attempt' });
    const [exam] = await db.query('SELECT * FROM exams WHERE id = ?', [req.params.id]);
    if (exam.length === 0) return res.status(404).json({ message: 'Exam not found' });
    const [attempt] = await db.query('INSERT INTO exam_attempts (exam_id, user_id) VALUES (?,?)', [req.params.id, req.user.id]);
    res.json({ attemptId: attempt.insertId, message: 'Exam started' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const submitAttempt = async (req, res) => {
  try {
    const { answers } = req.body;
    const attemptId = req.params.attemptId;
    const [attempts] = await db.query('SELECT * FROM exam_attempts WHERE id = ? AND user_id = ?', [attemptId, req.user.id]);
    if (attempts.length === 0) return res.status(404).json({ message: 'Attempt not found' });
    let totalScore = 0;
    for (const ans of answers) {
      const [question] = await db.query('SELECT * FROM questions WHERE id = ?', [ans.question_id]);
      let isCorrect = false;
      let marksObtained = 0;
      if (question[0]?.question_type === 'mcq' || question[0]?.question_type === 'true_false') {
        const [correctOpt] = await db.query('SELECT id FROM options WHERE question_id = ? AND is_correct = TRUE', [ans.question_id]);
        isCorrect = correctOpt[0]?.id === ans.selected_option_id;
        marksObtained = isCorrect ? question[0].marks : 0;
      }
      totalScore += marksObtained;
      await db.query(
        `INSERT INTO answers (attempt_id, question_id, selected_option_id, text_answer, is_correct, marks_obtained) VALUES (?,?,?,?,?,?)`,
        [attemptId, ans.question_id, ans.selected_option_id, ans.text_answer, isCorrect, marksObtained]);
    }
    const [exam] = await db.query('SELECT total_marks FROM exams WHERE id = ?', [attempts[0].exam_id]);
    const percentage = exam[0] ? (totalScore / exam[0].total_marks) * 100 : 0;
    await db.query(
      `UPDATE exam_attempts SET score=?, total_marks=?, percentage=?, status='submitted', end_time=NOW() WHERE id=?`,
      [totalScore, exam[0]?.total_marks, percentage, attemptId]);
    res.json({ message: 'Exam submitted', score: totalScore, percentage });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const logProctoringEvent = async (req, res) => {
  try {
    const { event_type, details } = req.body;
    await db.query('INSERT INTO proctoring_logs (attempt_id, event_type, details) VALUES (?,?,?)', [req.params.attemptId, event_type, details]);
    res.json({ message: 'Event logged' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getResults = async (req, res) => {
  try {
    const [results] = await db.query(
      `SELECT ea.*, e.title, e.total_marks, e.pass_marks, u.name as student_name
       FROM exam_attempts ea JOIN exams e ON ea.exam_id = e.id JOIN users u ON ea.user_id = u.id
       WHERE ea.user_id = ? AND ea.status = 'submitted' ORDER BY ea.end_time DESC`, [req.user.id]);
    res.json(results);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getAdminStats = async (req, res) => {
  try {
    const [[totalExams]] = await db.query('SELECT COUNT(*) as count FROM exams');
    const [[totalUsers]] = await db.query('SELECT COUNT(*) as count FROM users');
    const [[totalAttempts]] = await db.query('SELECT COUNT(*) as count FROM exam_attempts WHERE status="submitted"');
    const [[avgScore]] = await db.query('SELECT COALESCE(AVG(percentage),0) as avg FROM exam_attempts WHERE status="submitted"');
    const [recentAttempts] = await db.query(
      `SELECT ea.id, ea.score, ea.percentage, ea.status, e.title, u.name as student_name
       FROM exam_attempts ea JOIN exams e ON ea.exam_id = e.id JOIN users u ON ea.user_id = u.id
       ORDER BY ea.start_time DESC LIMIT 5`);
    res.json({ stats: { exams: totalExams.count, users: totalUsers.count, attempts: totalAttempts.count, avgScore: avgScore.avg }, recentAttempts });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { createExam, getExams, getExamById, updateExam, deleteExam, addQuestion, deleteQuestion, startAttempt, submitAttempt, logProctoringEvent, getResults, getAdminStats };

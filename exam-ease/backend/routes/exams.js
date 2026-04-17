const express = require('express');
const router = express.Router();
const { createExam, getExams, getExamById, updateExam, deleteExam, addQuestion, deleteQuestion, startAttempt, submitAttempt, logProctoringEvent, getResults, getAdminStats } = require('../controllers/examController');
const { auth, adminOnly, examinerOrAdmin } = require('../middleware/auth');

router.get('/', auth, getExams);
router.post('/', auth, examinerOrAdmin, createExam);
router.get('/my-results', auth, getResults);
router.get('/admin/stats', auth, adminOnly, getAdminStats);
router.get('/:id', auth, getExamById);
router.put('/:id', auth, examinerOrAdmin, updateExam);
router.delete('/:id', auth, examinerOrAdmin, deleteExam);
router.post('/:id/questions', auth, examinerOrAdmin, addQuestion);
router.delete('/:id/questions/:questionId', auth, examinerOrAdmin, deleteQuestion);
router.post('/:id/start', auth, startAttempt);
router.post('/attempt/:attemptId/submit', auth, submitAttempt);
router.post('/attempt/:attemptId/proctor', auth, logProctoringEvent);

module.exports = router;

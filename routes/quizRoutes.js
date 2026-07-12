const express = require('express');
const router = express.Router();
const {
  createQuiz,
  getQuizzesByCourse,
  getQuizById,
  submitQuiz,
  getMyResults,
  getQuizResults
} = require('../controllers/quizController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, authorize('teacher', 'admin'), createQuiz);

router.get('/results/my', protect, authorize('student'), getMyResults);

router.route('/:id')
  .get(protect, getQuizById);

router.post('/:id/submit', protect, authorize('student'), submitQuiz);
router.get('/:id/results', protect, authorize('teacher', 'admin'), getQuizResults);
router.get('/course/:courseId', protect, getQuizzesByCourse);

module.exports = router;

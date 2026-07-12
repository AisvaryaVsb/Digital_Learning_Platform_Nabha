const Quiz = require('../models/Quiz');
const Result = require('../models/Result');
const Course = require('../models/Course');

// @desc    Create a new quiz for a course
// @route   POST /api/quizzes
// @access  Private (Teacher)
exports.createQuiz = async (req, res) => {
  try {
    const { courseId, title, questions } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Verify teacher owns course or user is admin
    if (course.teacherId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to create a quiz for this course' });
    }

    const quiz = await Quiz.create({
      courseId,
      title,
      questions
    });

    res.status(201).json({ success: true, data: quiz });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get quizzes for a specific course
// @route   GET /api/quizzes/course/:courseId
// @access  Private
exports.getQuizzesByCourse = async (req, res) => {
  try {
    const quizzes = await Quiz.find({ courseId: req.params.courseId });
    res.json({ success: true, count: quizzes.length, data: quizzes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get quiz details by ID (filters correctAnswer for students)
// @route   GET /api/quizzes/:id
// @access  Private
exports.getQuizById = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    // Safe response - strip correctAnswer if role is student
    const quizObj = quiz.toObject();
    if (req.user.role === 'student') {
      quizObj.questions = quizObj.questions.map(q => {
        const { correctAnswer, ...safeQuestion } = q;
        return safeQuestion;
      });
    }

    res.json({ success: true, data: quizObj });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Submit answers and grade quiz
// @route   POST /api/quizzes/:id/submit
// @access  Private (Student)
exports.submitQuiz = async (req, res) => {
  try {
    const { answers } = req.body; // Array of objects: [{ questionId, selectedAnswer }]
    
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    let score = 0;
    const totalQuestions = quiz.questions.length;

    quiz.questions.forEach(q => {
      const submission = answers.find(ans => ans.questionId === q._id.toString());
      if (submission && submission.selectedAnswer.trim() === q.correctAnswer.trim()) {
        score++;
      }
    });

    const result = await Result.create({
      studentId: req.user._id,
      quizId: quiz._id,
      score,
      totalQuestions
    });

    res.status(201).json({
      success: true,
      data: {
        resultId: result._id,
        score,
        totalQuestions,
        percentage: totalQuestions > 0 ? (score / totalQuestions) * 100 : 0,
        date: result.date
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current student's performance results
// @route   GET /api/quizzes/results/my
// @access  Private (Student)
exports.getMyResults = async (req, res) => {
  try {
    const results = await Result.find({ studentId: req.user._id })
      .populate({
        path: 'quizId',
        select: 'title courseId',
        populate: {
          path: 'courseId',
          select: 'title subject'
        }
      })
      .sort({ date: -1 });

    res.json({ success: true, data: results });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all student results for a specific quiz (Teacher/Admin only)
// @route   GET /api/quizzes/:id/results
// @access  Private (Teacher/Admin)
exports.getQuizResults = async (req, res) => {
  try {
    const results = await Result.find({ quizId: req.params.id })
      .populate('studentId', 'name email school class')
      .sort({ score: -1 });

    res.json({ success: true, data: results });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

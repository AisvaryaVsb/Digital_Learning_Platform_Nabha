const User = require('../models/User');
const Course = require('../models/Course');
const Quiz = require('../models/Quiz');
const Result = require('../models/Result');
const Material = require('../models/Material');

// @desc    Get dashboard analytics / report metrics
// @route   GET /api/admin/metrics
// @access  Private (Admin)
exports.getMetrics = async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalTeachers = await User.countDocuments({ role: 'teacher' });
    const totalCourses = await Course.countDocuments();
    const totalResults = await Result.countDocuments();
    const totalQuizzes = await Quiz.countDocuments();
    const totalMaterials = await Material.countDocuments();

    // Average Quiz score percentage
    const allResults = await Result.find();
    let totalScorePercent = 0;
    if (allResults.length > 0) {
      allResults.forEach(r => {
        if (r.totalQuestions > 0) {
          totalScorePercent += (r.score / r.totalQuestions) * 100;
        }
      });
    }
    const avgScorePercent = allResults.length > 0 ? (totalScorePercent / allResults.length).toFixed(1) : 0;

    // School-wise user distribution
    const schoolStats = await User.aggregate([
      { $match: { role: 'student' } },
      { $group: { _id: '$school', count: { $sum: 1 } } }
    ]);

    res.json({
      success: true,
      data: {
        totalStudents,
        totalTeachers,
        totalCourses,
        totalResults,
        totalQuizzes,
        totalMaterials,
        avgScorePercent,
        schoolStats
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all students
// @route   GET /api/admin/students
// @access  Private (Admin)
exports.getStudents = async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).sort({ createdAt: -1 });
    res.json({ success: true, count: students.length, data: students });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all teachers
// @route   GET /api/admin/teachers
// @access  Private (Admin)
exports.getTeachers = async (req, res) => {
  try {
    const teachers = await User.find({ role: 'teacher' }).sort({ createdAt: -1 });
    res.json({ success: true, count: teachers.length, data: teachers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a teacher account
// @route   POST /api/admin/teachers
// @access  Private (Admin)
exports.createTeacher = async (req, res) => {
  try {
    const { name, email, password, school } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'Email address already registered' });
    }

    const teacher = await User.create({
      name,
      email,
      password,
      role: 'teacher',
      school
    });

    res.status(201).json({
      success: true,
      data: {
        _id: teacher._id,
        name: teacher.name,
        email: teacher.email,
        role: teacher.role,
        school: teacher.school
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete any user (student or teacher)
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Prevent self deletion
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Administrators cannot self-terminate accounts' });
    }

    // Cascading delete
    if (user.role === 'student') {
      await Result.deleteMany({ studentId: user._id });
    }

    if (user.role === 'teacher') {
      const courses = await Course.find({ teacherId: user._id });
      for (const course of courses) {
        // Delete material PDFs
        const materials = await Material.find({ courseId: course._id });
        materials.forEach(m => {
          const filePath = require('path').join(__dirname, '../public', m.fileUrl);
          if (require('fs').existsSync(filePath)) {
            try {
              require('fs').unlinkSync(filePath);
            } catch (err) {
              console.error(`Error deleting file: ${filePath}`, err);
            }
          }
        });
        await Material.deleteMany({ courseId: course._id });

        // Delete video files
        course.videos.forEach(v => {
          const filePath = require('path').join(__dirname, '../public', v.videoUrl);
          if (require('fs').existsSync(filePath)) {
            try {
              require('fs').unlinkSync(filePath);
            } catch (err) {
              console.error(`Error deleting file: ${filePath}`, err);
            }
          }
        });

        await Course.deleteOne({ _id: course._id });
      }
    }

    await User.deleteOne({ _id: user._id });

    res.json({ success: true, message: 'User and all associated academic items deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

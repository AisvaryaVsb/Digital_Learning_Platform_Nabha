const express = require('express');
const router = express.Router();
const {
  createCourse,
  getCourses,
  getCourseById,
  uploadMaterial,
  uploadVideo,
  deleteCourse
} = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.route('/')
  .get(protect, getCourses)
  .post(protect, authorize('teacher', 'admin'), createCourse);

router.route('/:id')
  .get(protect, getCourseById)
  .delete(protect, authorize('teacher', 'admin'), deleteCourse);

router.post('/:id/material', protect, authorize('teacher', 'admin'), upload.single('file'), uploadMaterial);
router.post('/:id/video', protect, authorize('teacher', 'admin'), upload.single('file'), uploadVideo);

module.exports = router;

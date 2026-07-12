const express = require('express');
const router = express.Router();
const {
  getMetrics,
  getStudents,
  getTeachers,
  createTeacher,
  deleteUser
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Lock down all admin routes to Admin role only
router.use(protect, authorize('admin'));

router.get('/metrics', getMetrics);
router.get('/students', getStudents);
router.route('/teachers')
  .get(getTeachers)
  .post(createTeacher);
router.delete('/users/:id', deleteUser);

module.exports = router;

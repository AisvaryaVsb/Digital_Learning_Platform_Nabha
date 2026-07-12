const Course = require('../models/Course');
const Material = require('../models/Material');
const path = require('path');
const fs = require('fs');

// @desc    Create a new course
// @route   POST /api/courses
// @access  Private (Teacher)
exports.createCourse = async (req, res) => {
  try {
    const { title, description, subject, class: courseClass } = req.body;

    const course = await Course.create({
      title,
      description,
      subject,
      class: courseClass,
      teacherId: req.user._id
    });

    res.status(201).json({ success: true, data: course });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all courses (with optional filters and search)
// @route   GET /api/courses
// @access  Private
exports.getCourses = async (req, res) => {
  try {
    const { subject, class: courseClass, search } = req.query;
    let query = {};

    if (subject) {
      query.subject = subject;
    }
    if (courseClass) {
      query.class = courseClass;
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Admin/Teacher can view all, Students can also view all courses
    const courses = await Course.find(query)
      .populate('teacherId', 'name email school')
      .populate('materials');

    res.json({ success: true, count: courses.length, data: courses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single course by ID
// @route   GET /api/courses/:id
// @access  Private
exports.getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('teacherId', 'name email school')
      .populate('materials');

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    res.json({ success: true, data: course });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Upload PDF study materials for a course
// @route   POST /api/courses/:id/material
// @access  Private (Teacher)
exports.uploadMaterial = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Verify teacher owns course or user is admin
    if (course.teacherId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to upload materials to this course' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a PDF study file' });
    }

    const fileUrl = `/uploads/materials/${req.file.filename}`;
    const material = await Material.create({
      title: req.body.title || req.file.originalname,
      fileUrl: fileUrl,
      courseId: course._id
    });

    course.materials.push(material._id);
    await course.save();

    res.status(201).json({ success: true, data: material });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Upload video lesson for a course
// @route   POST /api/courses/:id/video
// @access  Private (Teacher)
exports.uploadVideo = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Verify teacher owns course or user is admin
    if (course.teacherId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to upload videos to this course' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a video file' });
    }

    const videoUrl = `/uploads/videos/${req.file.filename}`;
    const newVideo = {
      title: req.body.title || req.file.originalname,
      videoUrl: videoUrl
    };

    course.videos.push(newVideo);
    await course.save();

    res.status(201).json({ success: true, data: course.videos });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a course
// @route   DELETE /api/courses/:id
// @access  Private (Teacher/Admin)
exports.deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Verify teacher owns course or user is admin
    if (course.teacherId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this course' });
    }

    // Delete associated material PDFs from filesystem
    const materials = await Material.find({ courseId: course._id });
    for (const m of materials) {
      const filePath = path.join(__dirname, '../public', m.fileUrl);
      if (fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch (err) {
          console.error(`Error deleting material file: ${filePath}`, err);
        }
      }
    }
    await Material.deleteMany({ courseId: course._id });

    // Delete associated videos from filesystem
    for (const v of course.videos) {
      const filePath = path.join(__dirname, '../public', v.videoUrl);
      if (fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch (err) {
          console.error(`Error deleting video file: ${filePath}`, err);
        }
      }
    }

    await Course.deleteOne({ _id: course._id });

    res.json({ success: true, message: 'Course and its assets deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

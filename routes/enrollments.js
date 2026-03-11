const express = require('express');
const router = express.Router();
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const { requireAuth } = require('../middleware/auth');

// POST /api/enrollments — Enroll in a course
router.post('/', requireAuth, async (req, res) => {
  try {
    const { courseId } = req.body;
    const studentId = req.session.studentId;

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Check capacity
    if (course.enrolled >= course.capacity) {
      return res.status(400).json({ success: false, message: 'Course is full. No seats available.' });
    }

    // Check for duplicate enrollment
    const existingEnrollment = await Enrollment.findOne({ studentId, courseId });
    if (existingEnrollment) {
      return res.status(400).json({ success: false, message: 'You are already enrolled in this course' });
    }

    // Create enrollment
    const enrollment = new Enrollment({ studentId, courseId });
    await enrollment.save();

    // Increment enrolled count
    course.enrolled += 1;
    await course.save();

    res.status(201).json({
      success: true,
      message: `Successfully enrolled in ${course.title}`,
      enrollment
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to enroll in course' });
  }
});

// GET /api/enrollments/my — Get current student's enrollments
router.get('/my', requireAuth, async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ studentId: req.session.studentId })
      .populate('courseId')
      .sort({ enrolledAt: -1 });

    res.json({ success: true, enrollments });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch enrollments' });
  }
});

// DELETE /api/enrollments/:id — Drop a course
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const enrollment = await Enrollment.findById(req.params.id);
    if (!enrollment) {
      return res.status(404).json({ success: false, message: 'Enrollment not found' });
    }

    // Verify ownership
    if (enrollment.studentId.toString() !== req.session.studentId.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    // Decrement enrolled count
    await Course.findByIdAndUpdate(enrollment.courseId, { $inc: { enrolled: -1 } });

    // Remove enrollment
    await Enrollment.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Successfully dropped the course' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to drop course' });
  }
});

module.exports = router;

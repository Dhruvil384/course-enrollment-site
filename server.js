const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const cors = require('cors');
const path = require('path');

// Import routes
const authRoutes = require('./routes/auth');
const courseRoutes = require('./routes/courses');
const enrollmentRoutes = require('./routes/enrollments');

// Import models for seeding
const Course = require('./models/Course');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: 'student-course-registration-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);

// Seed initial courses
async function seedCourses() {
  const count = await Course.countDocuments();
  if (count === 0) {
    const courses = [
      {
        title: 'Introduction to Computer Science',
        code: 'CS101',
        description: 'A foundational course covering basic concepts of computer science including algorithms, data structures, and programming fundamentals.',
        instructor: 'Dr. Alan Turing',
        credits: 4,
        capacity: 40
      },
      {
        title: 'Data Structures and Algorithms',
        code: 'CS201',
        description: 'In-depth study of data structures such as trees, graphs, hash tables, and sorting/searching algorithms.',
        instructor: 'Dr. Grace Hopper',
        credits: 4,
        capacity: 35
      },
      {
        title: 'Web Development Fundamentals',
        code: 'CS301',
        description: 'Learn to build modern web applications using HTML5, CSS3, JavaScript, and popular frameworks.',
        instructor: 'Prof. Tim Berners-Lee',
        credits: 3,
        capacity: 45
      },
      {
        title: 'Database Management Systems',
        code: 'CS401',
        description: 'Comprehensive study of relational and NoSQL databases, SQL, normalization, and database design.',
        instructor: 'Dr. Edgar Codd',
        credits: 3,
        capacity: 30
      },
      {
        title: 'Operating Systems',
        code: 'CS501',
        description: 'Study of operating system concepts including process management, memory management, file systems, and security.',
        instructor: 'Dr. Linus Torvalds',
        credits: 4,
        capacity: 30
      },
      {
        title: 'Machine Learning',
        code: 'CS601',
        description: 'Introduction to machine learning techniques including supervised learning, unsupervised learning, and neural networks.',
        instructor: 'Dr. Andrew Ng',
        credits: 3,
        capacity: 25
      },
      {
        title: 'Software Engineering',
        code: 'CS701',
        description: 'Principles of software development lifecycle, agile methodologies, testing, and project management.',
        instructor: 'Prof. Frederick Brooks',
        credits: 3,
        capacity: 35
      },
      {
        title: 'Computer Networks',
        code: 'CS801',
        description: 'Study of networking protocols, TCP/IP, network security, and distributed computing concepts.',
        instructor: 'Dr. Vint Cerf',
        credits: 3,
        capacity: 30
      }
    ];

    await Course.insertMany(courses);
    console.log('✅ Seeded initial courses');
  }
}

// Connect to MongoDB and start server
mongoose.connect('mongodb://localhost:27017/studentCourseDB')
  .then(async () => {
    console.log('✅ Connected to MongoDB');
    await seedCourses();
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });

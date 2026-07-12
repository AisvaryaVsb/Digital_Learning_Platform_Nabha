const mongoose = require('mongoose');
const User = require('./models/User');
const Course = require('./models/Course');
const Material = require('./models/Material');
const Quiz = require('./models/Quiz');
const Result = require('./models/Result');
require('dotenv').config();

const seedData = async () => {
  try {
    // Connect to Database
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB to seed data...');

    // Clear existing collections
    await User.deleteMany();
    await Course.deleteMany();
    await Material.deleteMany();
    await Quiz.deleteMany();
    await Result.deleteMany();
    console.log('Cleared existing database records.');

    // 1. Create Users
    // Admin
    const admin = await User.create({
      name: 'Admin Nabha DLP',
      email: 'admin@nabhadlp.org',
      password: 'adminpassword123',
      role: 'admin',
      school: 'District Education Office Nabha'
    });

    // Teacher
    const teacher = await User.create({
      name: 'Sukhpreet Singh',
      email: 'teacher@nabhadlp.org',
      password: 'teacherpassword123',
      role: 'teacher',
      school: 'Govt Senior Secondary School (Boys) Nabha'
    });

    // Student
    const student = await User.create({
      name: 'Harpreet Kaur',
      email: 'student@nabhadlp.org',
      password: 'studentpassword123',
      role: 'student',
      school: 'Govt Senior Secondary School (Girls) Nabha',
      class: 'Class 10'
    });

    console.log('Seeded Users: Admin, Teacher, Student.');

    // 2. Create Courses
    const mathematicsCourse = await Course.create({
      title: 'Introduction to Quadratic Equations',
      description: 'Learn the fundamentals of quadratic equations, finding roots, quadratic formula, and practical word problem applications customized for Class 10 Punjab School Education Board syllabus.',
      subject: 'Mathematics',
      class: 'Class 10',
      teacherId: teacher._id
    });

    const scienceCourse = await Course.create({
      title: 'Structure of the Atom',
      description: 'Explore Rutherford atomic model, Bohr atomic model, distribution of electrons in shells, valency, atomic number, and mass number.',
      subject: 'Science',
      class: 'Class 9',
      teacherId: teacher._id
    });

    console.log('Seeded Courses: Mathematics, Science.');

    // 3. Create Materials
    const mathPDF = await Material.create({
      title: 'Quadratic Equations Formula Sheet & Notes',
      fileUrl: '/uploads/materials/quadratic_notes_sample.pdf', // Dummy local file path
      courseId: mathematicsCourse._id
    });

    // Link material to course
    mathematicsCourse.materials.push(mathPDF._id);

    // Add a video lesson
    mathematicsCourse.videos.push({
      title: 'Quadratic Equations - Methods of Finding Roots',
      videoUrl: '/uploads/videos/quadratic_video_sample.mp4' // Dummy local file path
    });
    await mathematicsCourse.save();

    console.log('Seeded Materials & Video lessons for Mathematics.');

    // 4. Create Quiz
    const quiz = await Quiz.create({
      courseId: mathematicsCourse._id,
      title: 'Class 10 Algebra - Quadratic Equations Assessment',
      questions: [
        {
          questionText: 'What is the standard form of a quadratic equation?',
          options: [
            'ax + b = 0',
            'ax^2 + bx + c = 0',
            'ax^3 + bx^2 + cx + d = 0',
            'y = mx + c'
          ],
          correctAnswer: 'ax^2 + bx + c = 0'
        },
        {
          questionText: 'If the discriminant (b^2 - 4ac) of a quadratic equation is negative, the roots are:',
          options: [
            'Real and Equal',
            'Real and Distinct',
            'No Real Roots (Imaginary)',
            'Rational and Equal'
          ],
          correctAnswer: 'No Real Roots (Imaginary)'
        },
        {
          questionText: 'What are the roots of the equation x^2 - 5x + 6 = 0?',
          options: [
            'x = 2, x = 3',
            'x = -2, x = -3',
            'x = 1, x = 5',
            'x = 0, x = 6'
          ],
          correctAnswer: 'x = 2, x = 3'
        }
      ]
    });

    console.log('Seeded Quiz for Mathematics Course.');

    // 5. Seed a past test result for the student
    await Result.create({
      studentId: student._id,
      quizId: quiz._id,
      score: 2,
      totalQuestions: 3,
      date: new Date(Date.now() - 24 * 60 * 60 * 1000) // 1 day ago
    });
    console.log('Seeded Sample Quiz Result.');

    console.log('Database seeding successfully finished!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error: ', error.message);
    process.exit(1);
  }
};

seedData();

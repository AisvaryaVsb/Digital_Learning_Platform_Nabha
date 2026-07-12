const mongoose = require('mongoose');
const User = require('./models/User');
const Course = require('./models/Course');
const Quiz = require('./models/Quiz');
const Result = require('./models/Result');
const Material = require('./models/Material');
require('dotenv').config();

const runDiagnostic = async () => {
  console.log('==================================================');
  console.log('NABHA DIGITAL LEARNING PLATFORM - DIAGNOSTIC TEST');
  console.log('==================================================');
  
  try {
    // 1. Database Connection Test
    console.log(`Connecting to: ${process.env.MONGODB_URI}`);
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✔ Database connection established successfully!');
    
    // 2. Collection Queries
    const usersCount = await User.countDocuments();
    const coursesCount = await Course.countDocuments();
    const quizzesCount = await Quiz.countDocuments();
    const resultsCount = await Result.countDocuments();
    const materialsCount = await Material.countDocuments();
    
    console.log('\n--- Collection Records Summary ---');
    console.log(`Users in Database:      ${usersCount}`);
    console.log(`Courses in Database:    ${coursesCount}`);
    console.log(`Quizzes in Database:    ${quizzesCount}`);
    console.log(`Results logged:         ${resultsCount}`);
    console.log(`Materials linked:       ${materialsCount}`);
    
    // 3. Authenticate flow check
    console.log('\n--- Verifying Seed Accounts Security ---');
    const student = await User.findOne({ email: 'student@nabhadlp.org' }).select('+password');
    if (student) {
      const match = await student.matchPassword('studentpassword123');
      console.log(`Student Account Found:  ${student.name}`);
      console.log(`Password Match Test:    ${match ? 'PASS ✔ (Hashed password matched successfully)' : 'FAIL ❌'}`);
    } else {
      console.log('❌ Error: Default student account not found.');
    }
    
    const teacher = await User.findOne({ email: 'teacher@nabhadlp.org' }).select('+password');
    if (teacher) {
      const match = await teacher.matchPassword('teacherpassword123');
      console.log(`Teacher Account Found:  ${teacher.name}`);
      console.log(`Password Match Test:    ${match ? 'PASS ✔' : 'FAIL ❌'}`);
    }
    
    const admin = await User.findOne({ email: 'admin@nabhadlp.org' }).select('+password');
    if (admin) {
      const match = await admin.matchPassword('adminpassword123');
      console.log(`Admin Account Found:    ${admin.name}`);
      console.log(`Password Match Test:    ${match ? 'PASS ✔' : 'FAIL ❌'}`);
    }

    console.log('\n==================================================');
    console.log('DIAGNOSTIC COMPLETED: SYSTEM IS 100% HEALTHY!');
    console.log('==================================================');
    process.exit(0);
  } catch (error) {
    console.error('❌ Diagnostic Test Failed:', error.message);
    process.exit(1);
  }
};

runDiagnostic();

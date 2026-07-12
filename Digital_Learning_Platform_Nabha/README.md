# Digital Learning Platform for Rural School Students in Nabha

This is a complete full-stack web application designed to deliver quality educational resources (PDF notes, video lessons, and interactive quizzes) to rural school students in Nabha block, Patiala, Punjab.

---

## 1. Project Architecture Diagram

The application is built using the standard MVC (Model-View-Controller) architecture.

```mermaid
graph TD
    A[Client/Web Browser] -->|HTTP Requests / REST API| B[Express.js Server]
    B -->|Route Resolver| C[Controllers]
    C -->|JWT / Multer Middleware| D[Middlewares]
    C -->|CRUD Operations| E[Mongoose Models]
    E -->|Database Adapter| F[(MongoDB Database)]
    B -->|Static Middleware| G[Public Static Assets / HTML / CSS / JS]
```

---

## 2. Folder Structure

```
/Digital_Learning_Platform_Nabha
  /config
    db.js                  # Mongoose Connection setup
  /controllers
    adminController.js     # Analytics, user, and teacher management logic
    authController.js      # Student/teacher login & profile update controllers
    courseController.js    # Course creation, deletion, and material uploading
    quizController.js      # Quiz publishing, server-side grading, results tracking
  /middleware
    authMiddleware.js      # JWT verification & role authorization (Student/Teacher/Admin)
    uploadMiddleware.js    # Multer configuration for file destination & checks
  /models
    Course.js              # Course metadata containing references to files & videos
    Material.js            # PDF notes details referencing courseId
    Quiz.js                # Assessment MCQ question lists and correct solutions
    Result.js              # Student test attempts & scores database logs
    User.js                # General user registration model with roles (student/teacher/admin)
  /public                  # Frontend asset files
    /css
      style.css            # Custom CSS styles, glassmorphism, buttons, animations
    /js
      app.js               # Frontend router guard, fetch calls, cookie storage
    /uploads               # Folder containing teacher uploads
      /materials           # PDF lesson notes
      /videos              # Lecture MP4 videos
    index.html             # Main Landing home page
    register.html          # Student Registration card page
    login-student.html     # Student Login
    login-teacher.html     # Teacher Login
    login-admin.html       # Administrator Login
    dashboard.html         # Dynamically resolved role portal dashboard
    courses.html           # Searchable list of courses categorized by subject/class
    course-detail.html     # HTML5 video stream, PDF downloader, and quiz links
    quiz.html              # Question stepper for MCQ assessments
    profile.html           # Password updater & Student test result logbook
    about.html             # Informative mission page about Nabha block
    contact.html           # Interactive contact details & feedback form
  server.js                # Express app entry point
  seed.js                  # Database seed loader for instant demonstration data
  package.json             # NPM dependencies registry
  .env                     # Server configuration file
```

---

## 3. Database Schema

The platform stores data in 5 MongoDB collections:

### 1. User
* `name` (String, required): Full name of the user.
* `email` (String, required, unique): Email address (acts as login username).
* `password` (String, required): Hashed using `bcryptjs`.
* `role` (String, enum: `student`, `teacher`, `admin`): Identifies permission rights.
* `school` (String): Educational institution allocated.
* `class` (String): Class level grade (e.g. `Class 10`) - only applicable to students.

### 2. Course
* `title` (String, required): Subject topic title.
* `description` (String, required): Course summary details.
* `subject` (String, required): Topic area (e.g. Mathematics, Punjabi, Science).
* `class` (String, required): Target grade (e.g. Class 10).
* `teacherId` (ObjectId, ref User): Reference to the creator teacher.
* `materials` (Array of ObjectIds, ref Material): Linked PDF notes.
* `videos` (Array of Subdocuments):
  * `title` (String): Video lecture title.
  * `videoUrl` (String): Local server upload path.

### 3. Material
* `title` (String, required): File label.
* `fileUrl` (String, required): Download link.
* `courseId` (ObjectId, ref Course): Associated parent course.
* `uploadDate` (Date): Auto timestamp.

### 4. Quiz
* `courseId` (ObjectId, ref Course): Associated parent course.
* `title` (String, required): Assessment name.
* `questions` (Array of Subdocuments):
  * `questionText` (String): Question body.
  * `options` (Array of Strings): 4 MCQ options.
  * `correctAnswer` (String): String EXACTLY matching the correct option (verified server-side).

### 5. Result
* `studentId` (ObjectId, ref User): Submitting student.
* `quizId` (ObjectId, ref Quiz): Associated quiz.
* `score` (Number): Correct answers scored.
* `totalQuestions` (Number): Total questions in the quiz.
* `date` (Date): Submission timestamp.

---

## 4. API Endpoints Map

### Authentication
* `POST /api/auth/register` - Create student account (Public)
* `POST /api/auth/login` - Validate user credentials and role (Public)
* `GET /api/auth/profile` - Fetch authenticated user details (Private)
* `PUT /api/auth/profile` - Update profile settings (Private)

### Courses & Resources
* `GET /api/courses` - Search and list courses (Private)
* `GET /api/courses/:id` - Fetch course lessons, PDFs, and video links (Private)
* `POST /api/courses` - Create a course module (Private: Teacher/Admin)
* `DELETE /api/courses/:id` - Delete course and related filesystem files (Private: Teacher/Admin)
* `POST /api/courses/:id/material` - Upload PDF study materials (Private: Teacher/Admin)
* `POST /api/courses/:id/video` - Upload video lecture (Private: Teacher/Admin)

### Quizzes & Performance
* `POST /api/quizzes` - Publish a course quiz (Private: Teacher/Admin)
* `GET /api/quizzes/course/:courseId` - Retrieve quizzes linked to a course (Private)
* `GET /api/quizzes/:id` - Fetch quiz structure (strips answers for students) (Private)
* `POST /api/quizzes/:id/submit` - Grade and record quiz attempt (Private: Student)
* `GET /api/quizzes/results/my` - Fetch past quiz results for logged-in student (Private: Student)
* `GET /api/quizzes/:id/results` - Fetch scores of all students who took a quiz (Private: Teacher/Admin)

### Administration
* `GET /api/admin/metrics` - Fetch analytics metrics reports (Private: Admin)
* `GET /api/admin/students` - List all registered students (Private: Admin)
* `GET /api/admin/teachers` - List all registered teachers (Private: Admin)
* `POST /api/admin/teachers` - Create a verified teacher account (Private: Admin)
* `DELETE /api/admin/users/:id` - Purge a student or teacher from database (Private: Admin)

---

## 5. Installation Steps

### Prerequisites
* **Node.js** (v14 or above) installed.
* **MongoDB** (v4 or above) running locally (`mongodb://127.0.0.1:27017`) or a remote MongoDB Atlas URI.

### Setup Instructions
1. Open the project folder in your terminal:
   ```bash
   cd Digital_Learning_Platform_Nabha
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Set up configurations in `.env` file (already initialized, modify if needed):
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/digital_learning_nabha
   JWT_SECRET=supersecretjwtkeyfornabhadlp123!
   ```
4. Seed mock data to database:
   ```bash
   npm run seed
   ```
5. Start the Node.js server:
   ```bash
   npm run start
   ```
6. Open your web browser and navigate to:
   ```
   http://localhost:5000
   ```

---

## 6. Testing & Demonstration Guide

To demonstrate the full application lifecycle for final-year project reviews, log in using the pre-seeded credentials:

### 1. Student demonstration
* **Email**: `student@nabhadlp.org` | **Password**: `studentpassword123`
* View Class 10 subjects, download PDF equations note sheet, watch the quadratic equations root finding video lesson, attempt the algebraic assessment quiz, review dynamic score feedback, and visit your profile to check historical logs.

### 2. Teacher demonstration
* **Email**: `teacher@nabhadlp.org` | **Password**: `teacherpassword123`
* Create a new course, upload test PDF notes, upload MP4 video lessons, generate custom quizzes, and examine student score gradebooks.

### 3. Administrator demonstration
* **Email**: `admin@nabhadlp.org` | **Password**: `adminpassword123`
* Monitor platform user metrics, check school-wise enrollment reports, create teacher logins, and manage user directories.

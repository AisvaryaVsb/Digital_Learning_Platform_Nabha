# Viva Questions and Answers (B.Tech Final Year project preparation)

This document contains standard Viva questions and answers designed to assist students during their final year project examinations and technical interviews for the **Digital Learning Platform for Rural School Students in Nabha** project.

---

### Q1: What is the main objective of this project?
**Answer:**  
The main objective is to develop a responsive, web-based digital learning platform customized for rural school students in Nabha block, Patiala, Punjab. The platform bridges the digital divide by providing free, localized access to quality educational resources (PDF study notes, video lectures, and online self-evaluation quizzes) that are aligned with the Punjab School Education Board (PSEB) syllabus. It features distinct interfaces for Students, Teachers, and Administrators.

---

### Q2: Why did you choose the MERN/Node.js stack over PHP/XAMPP or Java JSP?
**Answer:**  
We chose Node.js and Express.js for the backend due to their asynchronous, event-driven, non-blocking I/O model. This model makes the application highly scalable and lightweight, which is suitable for handling multiple concurrent students. JavaScript is used on both the frontend and backend (full-stack JavaScript), simplifying development. Additionally, MongoDB's JSON-like document structure aligns with modern Javascript arrays and objects, removing the need for complex object-relational mapping (ORM) setups.

---

### Q3: What is MVC Architecture, and how is it implemented in your project?
**Answer:**  
MVC stands for Model-View-Controller. It is a design pattern that separates an application into three main components:
1. **Model:** Represents the data structure and schema logic. In our project, these are Mongoose schemas located in the `/models` folder (`User.js`, `Course.js`, `Quiz.js`, etc.).
2. **View:** Represents the user interface. In our project, these are static HTML files, Bootstrap styles, and frontend logic located in the `/public` directory.
3. **Controller:** Contains the business logic that handles incoming HTTP requests, interacts with models, and returns responses. These are located in `/controllers` (e.g., `authController.js`, `courseController.js`).
This separation makes the codebase clean, modular, testable, and easy to maintain.

---

### Q4: Explain the differences between SQL (Relational) and NoSQL (MongoDB) databases in the context of this project.
**Answer:**  
* **SQL Databases** (like MySQL or PostgreSQL) use structured table layouts with pre-defined schemas and foreign keys to enforce relationships.
* **NoSQL Databases** (like MongoDB) are document-oriented and store data in flexible, JSON-like structures (BSON).
For this project, MongoDB was selected because:
1. Learning resources, courses, and quiz questions vary in structure (e.g., some questions have 4 options, some might have different data types, and courses contain dynamic arrays of videos and PDFs). MongoDB stores these natively as subdocuments.
2. It supports fast queries using nested document population (using `populate()`), reducing query overhead.

---

### Q5: How does JWT Authentication work in your system? Is it stateful or stateless?
**Answer:**  
JWT (JSON Web Token) authentication is **stateless**.
1. When a student or teacher logs in (`POST /api/auth/login`), the server verifies their credentials.
2. If verified, the server generates a token containing a signed payload (the user's database ID) encrypted with a secret key (`JWT_SECRET`) and sends it back to the client.
3. The client stores this token in `localStorage`.
4. For all subsequent requests to protected endpoints, the client attaches this token in the headers as a `Bearer` token.
5. The server decrypts and verifies the signature using `jwt.verify()` via `authMiddleware.js`. Since the server does not store active session records in a database, it is completely stateless and scales efficiently.

---

### Q6: How does the application secure user passwords?
**Answer:**  
We secure passwords using **bcryptjs** password hashing:
1. We never store plain text passwords. Before saving a user model to MongoDB, a Mongoose pre-save middleware (`userSchema.pre('save')`) automatically generates a cryptographic salt (10 rounds) and hashes the password.
2. During login, the server retrieves the hashed password from the database (which is hidden by default during queries using `select: false` for security) and uses `bcrypt.compare()` to check if the entered password matches the hash. This protects user accounts against database breaches and dictionary attacks.

---

### Q7: How is file uploading managed for PDFs and video lessons?
**Answer:**  
We use **Multer**, a Node.js middleware for handling `multipart/form-data`.
1. In `middleware/uploadMiddleware.js`, we configure disk storage by specifying local directories (`/public/uploads/materials` for PDFs and `/public/uploads/videos` for MP4s).
2. Multer verifies the file's MIME type (only allowing `application/pdf` and `video/*`) and assigns a unique name combining the timestamp and original file extension to prevent duplicate filename overrides.
3. The controller saves the relative path string (e.g., `/uploads/materials/file.pdf`) to the database, allowing the client to access the assets statically.

---

### Q8: How did you implement course categorization and search on the frontend?
**Answer:**  
1. Courses are categorized using two fields in the Course model: `subject` (Mathematics, Science, Punjabi, etc.) and `class` (Class 6 through 12).
2. The search is handled using MongoDB query regex operators. The backend endpoint `GET /api/courses` reads query parameters (`search`, `subject`, `class`). If `search` is present, it constructs a case-insensitive regex query: `{ $or: [ { title: { $regex: search, $options: 'i' } }, { description: { $regex: search, $options: 'i' } } ] }`.
3. The client form fetches search parameters on inputs change and re-renders the responsive grid.

---

### Q9: How is quiz grading secured to prevent students from cheating?
**Answer:**  
To prevent client-side manipulation:
1. When a student requests quiz details via `GET /api/quizzes/:id`, the server dynamically clones the quiz object and **purges** the `correctAnswer` key from all questions before returning it to the client.
2. The student attempts the quiz, and the frontend sends only their selected choices (`[{ questionId, selectedAnswer }]`) to the server via `POST /api/quizzes/:id/submit`.
3. The server loads the authentic quiz (with answers) directly from MongoDB, evaluates each submission ID on the server side, calculates the score, and saves the `Result` log. This ensures the grading key is never exposed to the client.

---

### Q10: What are the main limitations of this system and how would you enhance them in a production environment?
**Answer:**  
* **Limitation 1 (Local Uploads):** Files are stored on the local server. If the server crashes or scales, uploaded files are lost.
  * *Enhancement:* Integrate cloud storage like Amazon S3 or Cloudinary.
* **Limitation 2 (Scalability):** Monolithic structure.
  * *Enhancement:* Refactor into microservices and use Docker containers for scaling.
* **Limitation 3 (Real-time Notifications):** Current system is request-response based.
  * *Enhancement:* Integrate WebSockets (Socket.io) to trigger instant notifications when a teacher uploads new materials.

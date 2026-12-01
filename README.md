# Student Management System

A beginner-friendly full-stack mini project using HTML, CSS, JavaScript, Node.js, Express, MongoDB and Mongoose.

## Requirements
- Node.js and npm
- MongoDB Community Server running locally

## Setup
1. Open this folder in VS Code.
2. Open the terminal in this folder.
3. Install packages:

   ```bash
   npm install
   ```

4. Start MongoDB Server (make sure the MongoDB Windows service is running).
5. Start the app:

   ```bash
   npm start
   ```

6. Open http://localhost:3000

## Features
- Create student records
- Read/list all students
- Update student records
- Delete student records
- Search by name, email, course or city
- Dashboard counts for students, courses and cities

## API routes
- GET `/api/students` — list all students
- POST `/api/students` — add a student
- PUT `/api/students/:id` — update a student
- DELETE `/api/students/:id` — delete a student

MongoDB database: `studentManagementDB`
Collection: `students`

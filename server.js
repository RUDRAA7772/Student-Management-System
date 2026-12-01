const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const studentSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    course: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true }
}, { timestamps: true });

const Student = mongoose.model('Student', studentSchema);

// READ: get all students
app.get('/api/students', async (req, res) => {
    try {
        const students = await Student.find().sort({ createdAt: -1 });
        res.json(students);
    } catch (err) {
        res.status(500).json({ message: 'Could not load students.' });
    }
});

// CREATE: add a student
app.post('/api/students', async (req, res) => {
    try {
        const { name, email, course, city } = req.body;
        if (!name || !email || !course || !city) {
            return res.status(400).json({ message: 'Please fill in all fields.' });
        }
        const student = await Student.create({ name, email, course, city });
        res.status(201).json(student);
    } catch (err) {
        res.status(400).json({ message: err.code === 11000 ? 'A student with this email already exists.' : err.message });
    }
});

// UPDATE: edit a student
app.put('/api/students/:id', async (req, res) => {
    try {
        const { name, email, course, city } = req.body;
        if (!name || !email || !course || !city) {
            return res.status(400).json({ message: 'Please fill in all fields.' });
        }
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            { name, email, course, city },
            { new: true, runValidators: true }
        );
        if (!student) return res.status(404).json({ message: 'Student not found.' });
        res.json(student);
    } catch (err) {
        res.status(400).json({ message: 'Could not update student. Check the details and ID.' });
    }
});

// DELETE: remove a student
app.delete('/api/students/:id', async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);
        if (!student) return res.status(404).json({ message: 'Student not found.' });
        res.json({ message: 'Student deleted successfully.' });
    } catch (err) {
        res.status(400).json({ message: 'Could not delete student.' });
    }
});

async function startServer() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/studentManagementDB');
        console.log('MongoDB Connected Successfully!');
        app.listen(PORT, () => {
            console.log(`Student Management System running at http://localhost:${PORT}`);
        });
    } catch (err) {
        console.error('MongoDB connection failed:', err.message);
        console.error('Make sure your MongoDB server is running.');
    }
}

startServer();

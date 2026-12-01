const form = document.getElementById('studentForm');
const tableBody = document.getElementById('studentTable');
const searchInput = document.getElementById('searchInput');
const submitButton = document.getElementById('submitButton');
const cancelEdit = document.getElementById('cancelEdit');
let students = [];
let editingId = null;

function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2600);
}

async function loadStudents() {
    tableBody.innerHTML = '<tr><td colspan="4" class="empty-state">Loading student records...</td></tr>';
    try {
        const response = await fetch('/api/students');
        if (!response.ok) throw new Error('Could not load students');
        students = await response.json();
        renderStudents();
        updateStats();
    } catch (error) {
        tableBody.innerHTML = '<tr><td colspan="4" class="empty-state">Could not connect to the server. Check that Node.js and MongoDB are running.</td></tr>';
        showToast(error.message);
    }
}

function renderStudents() {
    const search = searchInput.value.trim().toLowerCase();
    const filtered = students.filter(student =>
        [student.name, student.email, student.course, student.city]
            .some(value => value.toLowerCase().includes(search))
    );

    document.getElementById('studentCount').textContent = filtered.length;
    document.getElementById('showingText').textContent = `Showing ${filtered.length} of ${students.length} students`;

    if (!filtered.length) {
        tableBody.innerHTML = `<tr><td colspan="4" class="empty-state">${students.length ? 'No matching students found.' : 'No students yet. Add your first student using the form.'}</td></tr>`;
        return;
    }

    tableBody.innerHTML = filtered.map(student => {
        const initial = escapeHtml(student.name.charAt(0).toUpperCase());
        return `
            <tr>
                <td>
                    <div class="student-cell">
                        <div class="student-avatar">${initial}</div>
                        <div><div class="student-name">${escapeHtml(student.name)}</div><div class="student-email">${escapeHtml(student.email)}</div></div>
                    </div>
                </td>
                <td><span class="course-tag">${escapeHtml(student.course)}</span></td>
                <td>${escapeHtml(student.city)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="icon-button" title="Edit student" onclick="editStudent('${student._id}')">✎</button>
                        <button class="icon-button delete" title="Delete student" onclick="deleteStudent('${student._id}')">✕</button>
                    </div>
                </td>
            </tr>`;
    }).join('');
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[char]));
}

function updateStats() {
    document.getElementById('totalStudents').textContent = students.length;
    document.getElementById('totalCourses').textContent = new Set(students.map(s => s.course.toLowerCase())).size;
    document.getElementById('totalCities').textContent = new Set(students.map(s => s.city.toLowerCase())).size;
}

form.addEventListener('submit', async event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    const url = editingId ? `/api/students/${editingId}` : '/api/students';
    const method = editingId ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Something went wrong');

        showToast(editingId ? 'Student updated successfully!' : 'Student added successfully!');
        resetForm();
        await loadStudents();
    } catch (error) {
        showToast(error.message);
    }
});

function editStudent(id) {
    const student = students.find(item => item._id === id);
    if (!student) return;
    editingId = id;
    document.getElementById('name').value = student.name;
    document.getElementById('email').value = student.email;
    document.getElementById('course').value = student.course;
    if (!document.getElementById('course').value) {
        const other = document.querySelector('#course option:last-child');
        other.value = student.course;
        other.textContent = student.course;
        document.getElementById('course').value = student.course;
    }
    document.getElementById('city').value = student.city;
    document.getElementById('formKicker').textContent = 'EDIT STUDENT';
    document.getElementById('formTitle').textContent = 'Update details';
    submitButton.innerHTML = '<span>✓</span> Save changes';
    cancelEdit.classList.remove('hidden');
    document.getElementById('name').focus();
}

async function deleteStudent(id) {
    const student = students.find(item => item._id === id);
    if (!student || !confirm(`Delete ${student.name} from the student records?`)) return;
    try {
        const response = await fetch(`/api/students/${id}`, { method: 'DELETE' });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Delete failed');
        if (editingId === id) resetForm();
        showToast('Student deleted successfully!');
        await loadStudents();
    } catch (error) {
        showToast(error.message);
    }
}

function resetForm() {
    form.reset();
    editingId = null;
    document.getElementById('formKicker').textContent = 'STUDENT DETAILS';
    document.getElementById('formTitle').textContent = 'Add new student';
    submitButton.innerHTML = '<span>＋</span> Add student';
    cancelEdit.classList.add('hidden');
}

cancelEdit.addEventListener('click', resetForm);
searchInput.addEventListener('input', renderStudents);
document.getElementById('refreshButton').addEventListener('click', loadStudents);

loadStudents();

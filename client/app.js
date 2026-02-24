const API_URL = '/api/students';

// DOM Elements
const studentForm = document.getElementById('studentForm');
const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const studentsBody = document.getElementById('studentsBody');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const clearSearchBtn = document.getElementById('clearSearchBtn');
const toast = document.getElementById('toast');
const toastIcon = document.getElementById('toastIcon');
const toastMessage = document.getElementById('toastMessage');

// State
let editingId = null;
let allStudents = [];

// Fetch all students on load
document.addEventListener('DOMContentLoaded', fetchStudents);

// Form Submit Handler
studentForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Gather data
    const coursesStr = document.getElementById('courses').value;
    const coursesArray = coursesStr.split(',').map(c => c.trim()).filter(c => c);

    const studentData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        rollNumber: document.getElementById('rollNumber').value,
        department: document.getElementById('department').value,
        year: parseInt(document.getElementById('year').value),
        courses: coursesArray
    };

    try {
        if (editingId) {
            // Update
            const res = await fetch(`${API_URL}/${editingId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(studentData)
            });
            const data = await res.json();

            if (data.success) {
                showToast('Student updated successfully!');
                resetForm();
                fetchStudents();
            } else {
                showToast(data.message || 'Error updating student', 'error');
            }
        } else {
            // Create
            const res = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(studentData)
            });
            const data = await res.json();

            if (data.success) {
                showToast('Student added successfully!');
                resetForm();
                fetchStudents();
            } else {
                showToast(data.message || 'Error adding student', 'error');
            }
        }
    } catch (error) {
        showToast('Server connection error', 'error');
        console.error(error);
    }
});

// Cancel Edit
cancelBtn.addEventListener('click', resetForm);

// Search Handler
searchBtn.addEventListener('click', performSearch);
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') performSearch();
});
clearSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    clearSearchBtn.classList.add('hidden');
    fetchStudents();
});

// Fetch all students
async function fetchStudents() {
    studentsBody.innerHTML = `
        <tr>
            <td colspan="5" class="loading-state">
                <div class="spinner"></div>
                <p>Loading students...</p>
            </td>
        </tr>
    `;

    try {
        const res = await fetch(API_URL);
        const data = await res.json();

        if (data.success) {
            allStudents = data.data;
            renderStudents(allStudents);
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        studentsBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    <i class="fa-solid fa-exclamation-triangle" style="font-size: 2rem; color: #ef4444; margin-bottom: 1rem;"></i>
                    <p>Failed to load students. Is the server running?</p>
                </td>
            </tr>
        `;
        showToast('Failed to load data', 'error');
    }
}

// Perform Search
async function performSearch() {
    const query = searchInput.value.trim();

    if (!query) {
        fetchStudents();
        clearSearchBtn.classList.add('hidden');
        return;
    }

    clearSearchBtn.classList.remove('hidden');
    studentsBody.innerHTML = `
        <tr>
            <td colspan="5" class="loading-state">
                <div class="spinner"></div>
                <p>Searching...</p>
            </td>
        </tr>
    `;

    try {
        const res = await fetch(`${API_URL}/search?course=${encodeURIComponent(query)}`);
        const data = await res.json();

        if (data.success) {
            renderStudents(data.data);
            if (data.data.length === 0) {
                showToast(`No students found taking "${query}"`);
            } else {
                showToast(`Found ${data.data.length} student(s)`);
            }
        }
    } catch (error) {
        showToast('Search failed', 'error');
    }
}

// Render Students Table
function renderStudents(students) {
    if (students.length === 0) {
        studentsBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    <i class="fa-solid fa-folder-open" style="font-size: 2rem; color: #94a3b8; margin-bottom: 1rem;"></i>
                    <p>No students found. Add a new student to get started!</p>
                </td>
            </tr>
        `;
        return;
    }

    studentsBody.innerHTML = students.map(student => `
        <tr>
            <td style="font-family: monospace; color: #4f46e5; font-weight: 600;">#${student.rollNumber}</td>
            <td>
                <span class="student-name">${student.name}</span>
                <span class="student-email">${student.email}</span>
            </td>
            <td>
                <div style="font-weight: 500;">${student.department}</div>
                <div style="font-size: 0.75rem; color: #64748b;">Year ${student.year}</div>
            </td>
            <td>
                ${student.courses.map(course => `<span class="tag">${course}</span>`).join('')}
            </td>
            <td class="td-actions">
                <button onclick="editStudent('${student._id}')" class="action-btn edit-btn" title="Edit">
                    <i class="fa-solid fa-pen"></i>
                </button>
                <button onclick="deleteStudent('${student._id}')" class="action-btn delete-btn" title="Delete">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// Edit Student (populate form)
window.editStudent = (id) => {
    const student = allStudents.find(s => s._id === id);
    if (!student) return;

    editingId = student._id;

    document.getElementById('name').value = student.name;
    document.getElementById('email').value = student.email;
    document.getElementById('rollNumber').value = student.rollNumber;
    document.getElementById('department').value = student.department;
    document.getElementById('year').value = student.year;
    document.getElementById('courses').value = student.courses.join(', ');

    // Scroll to form
    document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });

    // Update UI
    formTitle.innerHTML = '<i class="fa-solid fa-pen-to-square"></i> Edit Student';
    submitBtn.innerHTML = '<i class="fa-solid fa-check"></i> Update Student';
    cancelBtn.classList.remove('hidden');
};

// Delete Student
window.deleteStudent = async (id) => {
    if (!confirm('Are you sure you want to delete this student?')) return;

    try {
        const res = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        const data = await res.json();

        if (data.success) {
            showToast('Student deleted completely');
            fetchStudents();
            if (editingId === id) resetForm();
        } else {
            showToast(data.message || 'Error deleting', 'error');
        }
    } catch (error) {
        showToast('Server error during deletion', 'error');
    }
};

// Reset Form State
function resetForm() {
    studentForm.reset();
    editingId = null;
    formTitle.innerHTML = '<i class="fa-solid fa-user-plus"></i> Add New Student';
    submitBtn.innerHTML = '<i class="fa-solid fa-save"></i> Save Student';
    cancelBtn.classList.add('hidden');
}

// Toast Notification System
let toastTimeout;
function showToast(message, type = 'success') {
    const toastContent = toast.querySelector('.toast-content');

    // Setup message and style
    toastMessage.textContent = message;

    if (type === 'success') {
        toastContent.className = 'toast-content';
        toastIcon.className = 'fa-solid fa-check-circle';
    } else {
        toastContent.className = 'toast-content error';
        toastIcon.className = 'fa-solid fa-circle-exclamation';
    }

    // Show toast
    toast.classList.remove('hidden', 'fade-out');

    // Clear existing timeout
    if (toastTimeout) clearTimeout(toastTimeout);

    // Hide after 3s
    toastTimeout = setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.classList.add('hidden'), 300); // wait for animation
    }, 3000);
}

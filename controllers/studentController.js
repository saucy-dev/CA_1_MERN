const Student = require("../models/Student");

// @desc    Add a new student
// @route   POST /api/students
const addStudent = async (req, res, next) => {
    try {
        const student = await Student.create(req.body);
        res.status(201).json({
            success: true,
            data: student,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all students
// @route   GET /api/students
const getAllStudents = async (req, res, next) => {
    try {
        const students = await Student.find();
        res.status(200).json({
            success: true,
            count: students.length,
            data: students,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get a student by ID
// @route   GET /api/students/:id
const getStudentById = async (req, res, next) => {
    try {
        const student = await Student.findById(req.params.id);
        if (!student) {
            return res.status(404).json({ success: false, message: "Student not found" });
        }
        res.status(200).json({ success: true, data: student });
    } catch (error) {
        next(error);
    }
};

// @desc    Update student details
// @route   PUT /api/students/:id
const updateStudent = async (req, res, next) => {
    try {
        const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!student) {
            return res.status(404).json({ success: false, message: "Student not found" });
        }
        res.status(200).json({ success: true, data: student });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a student
// @route   DELETE /api/students/:id
const deleteStudent = async (req, res, next) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);
        if (!student) {
            return res.status(404).json({ success: false, message: "Student not found" });
        }
        res.status(200).json({ success: true, message: "Student deleted successfully" });
    } catch (error) {
        next(error);
    }
};

// @desc    Search students by course name
// @route   GET /api/students/search?course=CourseName
const searchByCourse = async (req, res, next) => {
    try {
        const { course } = req.query;
        if (!course) {
            return res
                .status(400)
                .json({ success: false, message: "Please provide a course name as a query param" });
        }
        const students = await Student.find({
            courses: { $regex: course, $options: "i" },
        });
        res.status(200).json({
            success: true,
            count: students.length,
            data: students,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    addStudent,
    getAllStudents,
    getStudentById,
    updateStudent,
    deleteStudent,
    searchByCourse,
};

const express = require("express");
const router = express.Router();
const {
    addStudent,
    getAllStudents,
    getStudentById,
    updateStudent,
    deleteStudent,
    searchByCourse,
} = require("../controllers/studentController");

// Search must come BEFORE /:id to avoid conflict
router.get("/search", searchByCourse);

router.route("/").get(getAllStudents).post(addStudent);
router.route("/:id").get(getStudentById).put(updateStudent).delete(deleteStudent);

module.exports = router;

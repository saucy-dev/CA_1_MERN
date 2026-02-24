const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Student name is required"],
            trim: true,
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
        },
        rollNumber: {
            type: String,
            required: [true, "Roll number is required"],
            unique: true,
            trim: true,
        },
        courses: {
            type: [String],
            default: [],
        },
        department: {
            type: String,
            required: [true, "Department is required"],
            trim: true,
        },
        year: {
            type: Number,
            required: [true, "Year is required"],
            min: 1,
            max: 5,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Student", studentSchema);

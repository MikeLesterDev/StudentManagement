const mongoose = require("mongoose");

//SCHEMA
const studentSchema = new mongoose.Schema({
    name:
    {
        type: String,
        required: true
    },

    email:
    {
        type: String,
        required: true,
        unique: true
    },

    course:
    {
        type: String,
        required: true
    },

    yearLevel:
    {
        type: Number,
        required: true,
        min: 1,
        max: 4
    },
});

//MODEL
const Student = mongoose.model("Student",studentSchema);

//EXPORT
module.exports = Student;
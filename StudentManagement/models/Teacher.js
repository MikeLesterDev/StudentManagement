const mongoose = require("mongoose");
const { teacherConnection } = require("../config/database");

const teacherSchema = new mongoose.Schema({
    name: 
    { 
        type: String, 
        required: true, 
        trim: true 
    },

    email: 
    { 
        type: String, 
        required: true, 
        unique: true, 
    },

    subject: 
    { 
        type: String, 
        required: true, 
        trim: true 
    },
});

module.exports = teacherConnection.model("Teacher", teacherSchema);

const mongoose = require("mongoose");
const path = require("path");

require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const teacherConnection = mongoose.createConnection();

function getTeacherDatabaseUri() {
    if (process.env.TEACHER_MONGO_URI) return process.env.TEACHER_MONGO_URI;

    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI environment variable is not configured");
    }

    return process.env.MONGO_URI.replace(/\/[^/?]+(\?.*)?$/, "/teacher_management$1");
}

const connectDB = async ()=>
{
    try
    {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI environment variable is not configured");
        }

        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MongoDB");
    }

    catch(error)
    {
        console.error("Database connection failed!", error.message);
        process.exit(1);
    }
}

const connectTeacherDB = async () =>
{
    try
    {
        await teacherConnection.openUri(getTeacherDatabaseUri());
        console.log("Connected to Teacher MongoDB");
    }

    catch(error)
    {
        console.error("Teacher database connection failed!", error.message);
        process.exit(1);
    }
}

module.exports = connectDB;
module.exports.connectTeacherDB = connectTeacherDB;
module.exports.teacherConnection = teacherConnection;

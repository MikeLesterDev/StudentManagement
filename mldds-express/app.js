const path = require("path");
const express = require("express");
const connectDB = require("./StudentManagement/config/database");
const { connectTeacherDB } = require("./StudentManagement/config/database");
const errorHandler = require("./StudentManagement/middleware/errorHandler");

//STUDENT ROUTE
const studentRoutes = require("./StudentManagement/routes/studentRoutes");

//TEACHER ROUTE
const teacherRoutes = require("./StudentManagement/routes/teacherRoutes");

const app = express();

app.use(express.json());

//GUI
app.use(express.static(path.join(__dirname, "StudentManagement", "assets")));


//=================================  STUDENT  =================================
app.get("/", (req, res) => 
{
    res.sendFile(path.join(__dirname, "StudentManagement", "assets", "login.html"));
});

app.get("/students", (req, res) => 
{
    res.sendFile(path.join(__dirname, "StudentManagement", "assets", "viewStudent.html"));
});
app.use("/api/students", studentRoutes);

//=================================  TEACHER  =================================
app.get("/teachers", (req, res) => 
    {
    res.sendFile(path.join(__dirname, "StudentManagement", "assets", "viewTeacher.html"));
});
app.use("/api/teachers", teacherRoutes);


//ERROR HANDLER
app.use((req, res) => 
{
    res.status(404).json({ message: "API endpoint not found" });
});

app.use(errorHandler);

//SERVER STARTER
const startServer = async () => {

    try 
    {
        await connectDB();
        await connectTeacherDB();
        const port = process.env.PORT || 3000;

        app.listen(port, () => {
            console.log(`Server is running on http://localhost:${port}/`);
        });

    } 
    
    catch (error) 
    {
        console.error("ERROR! Unable to start application:", error.message);
        process.exit(1);
    }
};

startServer();

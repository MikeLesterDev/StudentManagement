const Student = require("../models/Student");

//=================================  CREATE/ADD  =================================
exports.createStudent = async (req, res, next) => {

    try 
    {
        const student = await Student.create(req.body);
        res.status(201).json({ message: "Student created successfully", data: student });
    } catch (error) {
        next(error);
    }
};

//=================================  RETRIEVE/READ  =================================
//GET ALL STUDENT
exports.getAllStudents = async (req, res, next) => {
    try 
    {
        const students = await Student.find();
        res.status(200).json({ count: students.length, data: students });
    } 
    
    catch (error) 
    {
        next(error);
    }
};

//GET SPECIFIC STUDNET BY ID
exports.getStudentById = async (req, res, next) => {

    try 
    {
        const student = await Student.findById(req.params.id);

        if (!student) 
        {
            return res.status(404).json({ message: "Student not found" });
        }

        res.status(200).json({ data: student });
    } 
    
    catch (error) 
    {
        next(error);
    }
};

//=================================  UPDATE/EDIT  =================================
exports.updateStudent = async (req, res, next) => {

    try 
    {
        const student = await Student.findByIdAndUpdate(req.params.id, req.body, 
        {
            returnDocument: "after",
            runValidators: true,
        });

        if (!student) 
        {
            return res.status(404).json({ message: "Student not found" });
        }

        res.status(200).json({ message: "Student updated successfully", data: student });
    } 
    
    catch (error) 
    {
        next(error);
    }
};

//=================================  DELETE  =================================
exports.deleteStudent = async (req, res, next) => {

    try 
    {
        const student = await Student.findByIdAndDelete(req.params.id);

        if (!student) 
        {
            return res.status(404).json({ message: "Student not found" });
        }

        res.status(200).json({ message: "Student deleted successfully" });
    } 
    
    catch (error) 
    {
        next(error);
    }
};

const asyncHandler = require("express-async-handler");
const { getAllStudents, addNewStudent, getStudentDetail, setStudentStatus, updateStudent } = require("./students-service");

const handleGetAllStudents = asyncHandler(async (req, res) => {
    try {
        const { name, className, section, roll } = req.query;
        
        const students = await getAllStudents({ name, className, section, roll });
        
        res.status(200).json({
            success: true,
            message: "Students retrieved successfully",
            data: students
        });
    } catch (error) {
        if (error.statusCode === 404) {
            return res.status(404).json({
                success: false,
                message: "No students found matching the specified criteria",
                error: "STUDENTS_NOT_FOUND"
            });
        }
        
        console.error("Error in handleGetAllStudents:", error);
        res.status(500).json({
            success: false,
            message: "Failed to retrieve students. Please try again later.",
            error: "INTERNAL_SERVER_ERROR"
        });
    }
});

const handleAddStudent = asyncHandler(async (req, res) => {
    try {
        const studentData = req.body;
        
        if (!studentData.name || !studentData.email) {
            return res.status(400).json({
                success: false,
                message: "Name and email are required fields",
                error: "MISSING_REQUIRED_FIELDS",
                details: {
                    name: !studentData.name ? "Name is required" : null,
                    email: !studentData.email ? "Email is required" : null
                }
            });
        }
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(studentData.email)) {
            return res.status(400).json({
                success: false,
                message: "Invalid email format",
                error: "INVALID_EMAIL_FORMAT"
            });
        }
        
        const result = await addNewStudent(studentData);
        
        res.status(201).json({
            success: true,
            message: result.message,
            data: result
        });
    } catch (error) {
        if (error.statusCode === 500) {
            return res.status(500).json({
                success: false,
                message: "Failed to add student. Please check the provided information and try again.",
                error: "STUDENT_ADDITION_FAILED"
            });
        }
        
        console.error("Error in handleAddStudent:", error);
        res.status(500).json({
            success: false,
            message: "An unexpected error occurred while adding the student. Please try again later.",
            error: "INTERNAL_SERVER_ERROR"
        });
    }
});

const handleUpdateStudent = asyncHandler(async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!id || isNaN(parseInt(id))) {
            return res.status(400).json({
                success: false,
                message: "Valid student ID is required",
                error: "INVALID_STUDENT_ID"
            });
        }
        
        const updateData = req.body;
        
        if (!updateData.basicDetails || (!updateData.basicDetails.name && !updateData.basicDetails.email)) {
            return res.status(400).json({
                success: false,
                message: "At least one field (name or email) is required for update",
                error: "MISSING_UPDATE_FIELDS"
            });
        }
        
        if (updateData.basicDetails.email) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(updateData.basicDetails.email)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid email format",
                    error: "INVALID_EMAIL_FORMAT"
                });
            }
        }
        
        updateData.id = id;
        
        const result = await updateStudent(updateData);
        
        res.status(200).json({
            success: true,
            message: result.message,
            data: result
        });
    } catch (error) {
        if (error.statusCode === 500) {
            return res.status(500).json({
                success: false,
                message: "Failed to update student. Please check the provided information and try again.",
                error: "STUDENT_UPDATE_FAILED"
            });
        }
        
        console.error("Error in handleUpdateStudent:", error);
        res.status(500).json({
            success: false,
            message: "An unexpected error occurred while updating the student. Please try again later.",
            error: "INTERNAL_SERVER_ERROR"
        });
    }
});

const handleGetStudentDetail = asyncHandler(async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!id || isNaN(parseInt(id))) {
            return res.status(400).json({
                success: false,
                message: "Valid student ID is required",
                error: "INVALID_STUDENT_ID"
            });
        }
        
        const student = await getStudentDetail(parseInt(id));
        
        res.status(200).json({
            success: true,
            message: "Student details retrieved successfully",
            data: student
        });
    } catch (error) {
        if (error.statusCode === 404) {
            return res.status(404).json({
                success: false,
                message: "Student not found with the specified ID",
                error: "STUDENT_NOT_FOUND"
            });
        }
        
        console.error("Error in handleGetStudentDetail:", error);
        res.status(500).json({
            success: false,
            message: "Failed to retrieve student details. Please try again later.",
            error: "INTERNAL_SERVER_ERROR"
        });
    }
});

const handleStudentStatus = asyncHandler(async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!id || isNaN(parseInt(id))) {
            return res.status(400).json({
                success: false,
                message: "Valid student ID is required",
                error: "INVALID_STUDENT_ID"
            });
        }
        
        const { status, reviewerId } = req.body;
        
        if (!status || !reviewerId) {
            return res.status(400).json({
                success: false,
                message: "Status and reviewer ID are required fields",
                error: "MISSING_REQUIRED_FIELDS",
                details: {
                    status: !status ? "Status is required" : null,
                    reviewerId: !reviewerId ? "Reviewer ID is required" : null
                }
            });
        }
        
        if (![true, false].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be a boolean value (true/false)",
                error: "INVALID_STATUS_VALUE"
            });
        }
        
        if (isNaN(parseInt(reviewerId))) {
            return res.status(400).json({
                success: false,
                message: "Valid reviewer ID is required",
                error: "INVALID_REVIEWER_ID"
            });
        }
        
        const result = await setStudentStatus({
            userId: parseInt(id),
            reviewerId: parseInt(reviewerId),
            status: status
        });
        
        res.status(200).json({
            success: true,
            message: result.message,
            data: result
        });
    } catch (error) {
        if (error.statusCode === 404) {
            return res.status(404).json({
                success: false,
                message: "Student not found with the specified ID",
                error: "STUDENT_NOT_FOUND"
            });
        }
        
        if (error.statusCode === 500) {
            return res.status(500).json({
                success: false,
                message: "Failed to update student status. Please try again later.",
                error: "STATUS_UPDATE_FAILED"
            });
        }
        
        console.error("Error in handleStudentStatus:", error);
        res.status(500).json({
            success: false,
            message: "An unexpected error occurred while updating student status. Please try again later.",
            error: "INTERNAL_SERVER_ERROR"
        });
    }
});

module.exports = {
    handleGetAllStudents,
    handleGetStudentDetail,
    handleAddStudent,
    handleStudentStatus,
    handleUpdateStudent,
};

const Student = require('../models/Student');
const User = require('../models/User');
const { ensureStudentClassAssignment } = require('./classAssignment');

const requireStudentProfile = async (req, res, options = {}) => {
  const {
    populate,
    createIfMissingClass = false,
    preferActiveSession = false,
    errorMessage = 'Student profile not found',
    createIfMissingProfile = true
  } = options;

  const userId = req.user?.id || req.user?._id || req.user?.userId;
  let query = Student.findOne({ user: userId });
  if (populate) {
    query = query.populate(populate);
  }

  let student = await query;
  
  // If student profile not found and we should create it
  if (!student && createIfMissingProfile) {
    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return null;
    }
    
    // Generate a simple roll number if we don't have one
    const rollNo = `S${Date.now()}`;
    const semester = 1;
    const department = 'Unassigned';
    const section = 'A';
    
    student = new Student({
      user: userId,
      rollNo,
      semester,
      department,
      section
    });
    
    await student.save();
    // Repopulate if needed
    if (populate) {
      student = await Student.findById(student._id).populate(populate);
    }
  }
  
  if (!student) {
    res.status(404).json({ message: errorMessage });
    return null;
  }

  if (createIfMissingClass || preferActiveSession) {
    await ensureStudentClassAssignment(student, {
      createIfMissing: createIfMissingClass,
      preferActiveSession
    });
  }

  return student;
};

module.exports = {
  requireStudentProfile
};

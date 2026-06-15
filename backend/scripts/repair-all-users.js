
const dotenv = require('dotenv');
dotenv.config({ path: '.env' });
const connectDB = require('../config/db');
const User = require('../models/User');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const Class = require('../models/Class');
const Assignment = require('../models/Assignment');
const AllowedUser = require('../models/AllowedUser');
const { assignClassesToTeacher } = require('../utils/assignClassesToTeacher');
const { ensureStudentClassAssignment } = require('../utils/classAssignment');

const run = async () => {
  try {
    await connectDB();
    console.log('=== Connected to DB ===');

    // 1. List all users
    const users = await User.find().sort({ createdAt: -1 });
    console.log(`Total users in DB: ${users.length}`);

    // 2. Verify all users (set isVerified = true if not already)
    let updatedUsers = 0;
    for (const user of users) {
      if (!user.isVerified) {
        user.isVerified = true;
        user.lastLoginAt = user.lastLoginAt || new Date();
        await user.save();
        updatedUsers++;
        console.log(`✅ Verified user: ${user.email} (${user.role})`);
      }
    }
    console.log(`\nVerified ${updatedUsers} users`);

    // 3. Add all teacher/admin emails to AllowedUser
    console.log('\n=== Adding all users to AllowedUser ===');
    let addedToAllowed = 0;
    for (const user of users) {
      if (['teacher', 'admin'].includes(user.role)) {
        const existingAllowed = await AllowedUser.findOne({ email: user.email, role: user.role });
        if (!existingAllowed) {
          const newAllowed = new AllowedUser({
            email: user.email,
            role: user.role,
            active: true
          });
          await newAllowed.save();
          addedToAllowed++;
          console.log(`✅ Added to allowed: ${user.email} (${user.role})`);
        }
      }
    }
    console.log(`\nAdded ${addedToAllowed} users to AllowedUser`);

    // 4. Ensure all teachers have classes/assignments
    console.log('\n=== Checking Teachers ===');
    const teachers = await Teacher.find().populate('user');
    console.log(`Total teachers: ${teachers.length}`);

    for (const teacher of teachers) {
      const classCount = await Class.countDocuments({ teacher: teacher._id });
      console.log(`\nTeacher: ${teacher.user?.email || teacher._id} - Current classes: ${classCount}`);

      if (classCount < 3) {
        console.log('Adding classes, assignments, students...');
        await assignClassesToTeacher(teacher._id, teacher.department);
      }
    }

    // 5. Ensure all students have class assignments
    console.log('\n=== Checking Students ===');
    const students = await Student.find().populate('user');
    console.log(`Total students: ${students.length}`);

    for (const student of students) {
      await ensureStudentClassAssignment(student, { createIfMissing: true });
    }

    console.log('\n=== All done! ===');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

run();

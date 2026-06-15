require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Student = require('./models/Student');
const Teacher = require('./models/Teacher');
const LiveSession = require('./models/LiveSession');
const Class = require('./models/Class');

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('connected');
    const sessions = await LiveSession.find().limit(20).populate('class', 'name department semester section').populate({ path: 'teacher', populate: { path: 'user', select: 'name email' } }).lean();
    console.log('sessions', sessions.length);
    sessions.forEach((s, idx) => {
      console.log(idx, s._id.toString(), s.subject, s.status, s.class?.name, s.class?._id?.toString(), s.teacher?.user?.email);
    });
    const student = await User.findOne({ email: 'student1@gmail.com' }).lean();
    console.log('student user', student?.email, student?.role);
    const studentProfile = student ? await Student.findOne({ user: student._id }).populate('class', 'name department semester section').lean() : null;
    console.log('student profile', studentProfile ? { id: studentProfile._id.toString(), class: studentProfile.class?.name, classId: studentProfile.class?._id?.toString() } : null);
    if (studentProfile && studentProfile.class) {
      const classDoc = await Class.findById(studentProfile.class._id).populate('students', 'user').lean();
      console.log('class students count', classDoc ? classDoc.students.length : null);
    }
    await mongoose.disconnect();
  } catch (e) {
    console.error('err', e);
    process.exit(1);
  }
})();

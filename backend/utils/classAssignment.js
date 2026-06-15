const Class = require('../models/Class');
const LiveSession = require('../models/LiveSession');

const escapeRegExp = (value = '') => value.toString().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const normalizeDepartment = (value) => value?.toString().trim();

const addStudentToClass = async (student, classId) => {
  if (!student || !classId) return student;

  const classDoc = await Class.findById(classId);
  if (!classDoc) return student;

  const studentId = student._id.toString();
  await Class.updateMany(
    { _id: { $ne: classDoc._id }, students: student._id },
    { $pull: { students: student._id } }
  );

  const hasStudent = classDoc.students.some((id) => id.toString() === studentId);
  if (!hasStudent) {
    classDoc.students.push(student._id);
    await classDoc.save();
  }

  if (!student.class || student.class.toString() !== classDoc._id.toString()) {
    student.class = classDoc._id;
    await student.save();
  }

  return student;
};

const findMatchingClass = async (student) => {
  const department = normalizeDepartment(student.department);
  const semester = Number(student.semester);
  const section = student.section || 'A';
  if (!department || !Number.isFinite(semester)) return null;

  const query = {
    department: new RegExp(`^${escapeRegExp(department)}$`, 'i'),
    semester,
    section: new RegExp(`^${escapeRegExp(section)}$`, 'i')
  };

  const classes = await Class.find(query).sort({ createdAt: 1 });
  if (!classes.length) return null;

  return classes.sort((a, b) => (a.students?.length || 0) - (b.students?.length || 0))[0];
};

const createClassForStudent = async (student) => {
  const department = normalizeDepartment(student.department) || 'Unassigned';
  const semester = Number(student.semester) || 1;
  const section = student.section || 'A';
  const name = `${department} ${semester} Sem - Section ${section}`;
  return Class.create({
    name,
    department,
    semester,
    section,
    subjects: ['Computer Science'],
    students: []
  });
};

const findActiveSessionClass = async (student) => {
  const department = normalizeDepartment(student.department);
  const semester = Number(student.semester);
  if (!department || !Number.isFinite(semester)) return null;

  const sessions = await LiveSession.find({
    status: 'active',
    endsAt: { $gt: new Date() }
  }).populate('class');

  const matchingSession = sessions.find((session) => (
    session.class
    && session.class.department?.toString().trim().toLowerCase() === department.toLowerCase()
    && Number(session.class.semester) === semester
  ));

  return matchingSession?.class || null;
};

const ensureStudentClassAssignment = async (student, options = {}) => {
  if (!student) return student;

  if (options.preferActiveSession) {
    const activeClass = await findActiveSessionClass(student);
    if (activeClass && (!student.class || student.class.toString() !== activeClass._id.toString())) {
      return addStudentToClass(student, activeClass._id);
    }
  }

  if (student.class) {
    const existingClass = await Class.findById(student.class);
    if (existingClass) {
      await addStudentToClass(student, existingClass._id);
      return student;
    }
    student.class = undefined;
  }

  const matchedClass = await findMatchingClass(student) || (options.createIfMissing ? await createClassForStudent(student) : null);

  if (matchedClass) {
    return addStudentToClass(student, matchedClass._id);
  }

  return student;
};

const syncClassStudents = async (classId) => {
  const classDoc = await Class.findById(classId);
  if (!classDoc) return null;

  const students = await require('../models/Student').find({
    department: new RegExp(`^${escapeRegExp(classDoc.department)}$`, 'i'),
    semester: Number(classDoc.semester)
  });

  for (const student of students) {
    if (!student.class) {
      student.class = classDoc._id;
      await student.save();
    }
    if (student.class?.toString() === classDoc._id.toString() && !classDoc.students.some((id) => id.toString() === student._id.toString())) {
      classDoc.students.push(student._id);
    }
  }

  await classDoc.save();
  return classDoc;
};

module.exports = {
  addStudentToClass,
  ensureStudentClassAssignment,
  syncClassStudents
};

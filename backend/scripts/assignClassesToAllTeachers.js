
require('dotenv').config();
const connectDB = require('../config/db');
const { assignClassesToAllTeachers } = require('../utils/assignClassesToTeacher');

const run = async () => {
  await connectDB();
  console.log('Connected to MongoDB');
  await assignClassesToAllTeachers();
  console.log('Done');
  process.exit(0);
};

run().catch(err => {
  console.error(err);
  process.exit(1);
});

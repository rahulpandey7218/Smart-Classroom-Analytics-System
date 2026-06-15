const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');

async function run() {
  await connectDB();

  const users = await User.find({}).select('email role name');
  console.log('User roles:');
  users.forEach(u => {
    console.log(`- ${u.email}: role="${u.role}" (type: ${typeof u.role})`);
  });

  process.exit(0);
}

run().catch(console.error);

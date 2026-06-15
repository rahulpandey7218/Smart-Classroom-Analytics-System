const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');

dotenv.config();

const run = async () => {
  await connectDB();

  // Update all users to be verified and set lastLoginAt if not present
  const result = await User.updateMany({}, { 
    $set: { 
      isVerified: true, 
      lastLoginAt: new Date(Date.now() - 1000 * 60 * 60 * 24) 
    } 
  });

  console.log('Updated users:', result.modifiedCount);
  process.exit(0);
};

run().catch(err => {
  console.error('Error fixing users:', err);
  process.exit(1);
});

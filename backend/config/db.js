const mongoose = require('mongoose');

const validateMongoUri = (uri) => {
  if (!uri) {
    throw new Error('MONGO_URI is missing in backend/.env');
  }

  try {
    const parsed = new URL(uri);
    const isMongoProtocol = parsed.protocol === 'mongodb:' || parsed.protocol === 'mongodb+srv:';

    if (!isMongoProtocol || !parsed.hostname) {
      throw new Error();
    }
  } catch (err) {
    throw new Error('MONGO_URI is invalid. Check the MongoDB Atlas connection string in backend/.env');
  }
};

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error('MongoDB Connection Error: MONGO_URI is missing from backend/.env.');
    console.error('Create a backend/.env file containing a valid MongoDB connection string, for example:');
    console.error('MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/mydatabase?retryWrites=true&w=majority');
    process.exit(1);
  }

  validateMongoUri(mongoUri);

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (err) {
    console.error('MongoDB Connection Error: authentication failed or connection string is invalid.');
    console.error('Check the Atlas database username, password, and URI in backend/.env.');
    console.error('If your password contains @, #, ?, /, or %, you must URL-encode it.');
    console.error('PowerShell: [uri]::EscapeDataString("your-password-here")');
    console.error('Original error:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;

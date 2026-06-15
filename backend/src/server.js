require('dotenv').config();
const http = require('http');
const app = require('./app');
const connectDB = require('./config/database');

connectDB();

const server = http.createServer(app);

// Try these ports in order until we find a free one
const ports = [12345, 23456, 34567, 45678, 56789, 67890];
let currentPortIndex = 0;

const startServer = (port) => {
  server.listen(port, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${port}`);
    console.log(`Health check: http://localhost:${port}/api/health`);
    
    // Also update the .env file with the working port for convenience
    const fs = require('fs');
    const path = require('path');
    const envPath = path.join(__dirname, '../.env');
    let envContent = fs.readFileSync(envPath, 'utf8');
    envContent = envContent.replace(/PORT=\d+/, `PORT=${port}`);
    fs.writeFileSync(envPath, envContent);
  });
};

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    if (currentPortIndex < ports.length - 1) {
      console.log(`Port ${ports[currentPortIndex]} is busy, trying ${ports[currentPortIndex + 1]}...`);
      currentPortIndex++;
      startServer(ports[currentPortIndex]);
    } else {
      console.error('All tried ports are busy! Please free up a port.');
      process.exit(1);
    }
  } else {
    throw error;
  }
});

// Start with the first port in our list
startServer(ports[currentPortIndex]);

require('dotenv').config();
const app = require('./app');
const connectDatabase = require('./config/db');
const mongoose = require('mongoose');

const port = Number(process.env.PORT) || 5000;

async function startServer() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('Set JWT_SECRET to a random value of at least 32 characters in backend/.env.');
  }
  await connectDatabase();
  return new Promise((resolve, reject) => {
    const server = app.listen(port, () => {
      console.log(`MediFind Fullstack API is running at http://localhost:${port}`);
      resolve(server);
    });
    server.once('error', reject);
  });
}

if (require.main === module) {
  startServer().catch(async (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${port} is already in use. Stop the other server or choose another PORT in backend/.env.`);
    } else {
      console.error('Unable to start MediFind Fullstack API:', error.message);
    }
    await mongoose.disconnect();
    process.exitCode = 1;
  });
}

module.exports = app;

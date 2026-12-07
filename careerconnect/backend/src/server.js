require('dotenv').config();
const app = require('./app');
const { connectDB } = require('./config/db');

const PORT = process.env.PORT || 5000;

connectDB().then((dbConn) => {
  if (!dbConn) {
    console.error('[Server] CRITICAL: Could not connect to any MongoDB instance.');
    console.error('[Server] API calls requiring the database will fail.');
    console.error('[Server] Fix: Install MongoDB locally, or update MONGODB_URI in backend/.env to a MongoDB Atlas URI.');
  }

  const server = app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`  CareerConnect Backend API Server is running!`);
    console.log(`  Port: ${PORT}`);
    console.log(`  Mode: ${process.env.NODE_ENV || 'development'}`);
    console.log(`  Health Check: http://localhost:${PORT}/api/health`);
    console.log(`====================================================`);
  });

  process.on('unhandledRejection', (err) => {
    console.error(`[Unhandled Rejection]: ${err.message}`);
  });

  process.on('uncaughtException', (err) => {
    console.error(`[Uncaught Exception]: ${err.message}`);
  });

  const gracefulShutdown = () => {
    console.log('[Server] Gracefully shutting down...');
    server.close(() => {
      console.log('[Server] HTTP server closed.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', gracefulShutdown);
  process.on('SIGINT', gracefulShutdown);
}).catch((err) => {
  console.error('[Server Startup Error]:', err.message);
});

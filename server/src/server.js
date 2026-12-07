// Connects MongoDB, then starts the HTTP API.
const app = require('./app');
const connectDatabase = require('./config/db');
const env = require('./config/env');
const { scheduleDeadlineReminders } = require('./jobs/deadlineReminder.job');

async function startServer() {
  await connectDatabase();
  scheduleDeadlineReminders();
  app.listen(env.port, () => {
    console.log(`Server running on ${env.port}`);
  });
}

startServer().catch((error) => {
  console.error('Unable to start server:', error.message);
  process.exitCode = 1;
});

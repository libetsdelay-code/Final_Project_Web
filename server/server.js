const app = require('./app');
const { initDatabase } = require('./db');
const { initializeSchema } = require('./services/databaseService');
const config = require('./config/app');

async function bootstrap() {
  try {
    // Initialize database connection
    await initDatabase();
    
    // Initialize schema and seed data
    await initializeSchema();
    
    // Start server
    app.listen(config.port, () => {
      console.log(`Server running on port ${config.port}`);
      console.log(`Environment: ${config.nodeEnv}`);
    });
  } catch (error) {
    console.error('Failed to bootstrap application:', error);
    process.exit(1);
  }
}

bootstrap();


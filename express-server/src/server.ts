import app from "./app";
import { env } from "./config/env";
import { createPool, testConnection } from "./config/db";

// Initialize database connection pool
createPool();

// Test database connection
testConnection().catch((error) => {
  console.error("Failed to connect to database:", error);
  process.exit(1);
});

// Start server
const PORT = env.PORT;
const HOST = env.HOST;

app.listen(PORT, HOST, () => {
  console.log('\n' + '='.repeat(80));
  console.log(`🚀 Server running on http://${HOST}:${PORT}`);
  console.log(`📚 API Documentation: http://${HOST}:${PORT}/api-docs`);
  console.log(`🏥 Health Check: http://${HOST}:${PORT}/api/health`);
  console.log(`📝 Request logging: ENABLED`);
  console.log('='.repeat(80) + '\n');
});

// Graceful shutdown
process.on("SIGTERM", async () => {
  console.log("SIGTERM signal received: closing HTTP server");
  const { closePool } = await import("./config/db");
  await closePool();
  process.exit(0);
});

process.on("SIGINT", async () => {
  console.log("SIGINT signal received: closing HTTP server");
  const { closePool } = await import("./config/db");
  await closePool();
  process.exit(0);
});

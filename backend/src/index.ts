import app from "./app";
import { env } from "./config/env";
import { prisma } from "./config/database";

const startServer = async (): Promise<void> => {
  try {
    // Verify DB connection before starting the server
    await prisma.$connect();
    console.log("✅  Database connected successfully");

    const server = app.listen(env.port, () => {
      console.log(
        `🚀  Server running on http://localhost:${env.port} [${env.nodeEnv}]`,
      );
      console.log(`📋  API base: http://localhost:${env.port}/api/v1`);
    });

    // Graceful shutdown
    const shutdown = async (signal: string): Promise<void> => {
      console.log(`\n${signal} received — shutting down gracefully…`);
      server.close(async () => {
        await prisma.$disconnect();
        console.log("💤  Server closed");
        process.exit(0);
      });
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
  } catch (error) {
    console.error("❌  Failed to start server:", error);
    await prisma.$disconnect();
    process.exit(1);
  }
};

startServer();

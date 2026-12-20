const dotenv = require("dotenv");
dotenv.config();

const app = require("./src/app");
const { pool, initializeDatabase } = require("./src/config/database");
const { redisClient, connectRedis } = require("./src/config/redis");

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
    try {
        if (!process.env.DATABASE_URL) {
            throw new Error("DATABASE_URL is missing from environment variables.");
        }
        if (!process.env.REDIS_URL) {
            throw new Error("REDIS_URL is missing from environment variables.");
        }
        if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
            throw new Error("Set JWT_SECRET to a random value of at least 32 characters.");
        }

        await initializeDatabase();
        await pool.query("SELECT 1");
        console.log("PostgreSQL connected and users table is ready.");

        await connectRedis();
        await redisClient.ping();
        console.log("Redis connected.");

        const server = app.listen(PORT, "0.0.0.0", () => {
            console.log(`Backend running on port ${PORT}`);
        });

        const shutdown = async (signal) => {
            console.log(`${signal} received. Shutting down...`);
            server.close(async () => {
                try {
                    if (redisClient.isOpen) await redisClient.quit();
                    await pool.end();
                    process.exit(0);
                } catch (error) {
                    console.error("Shutdown error:", error);
                    process.exit(1);
                }
            });
        };

        process.on("SIGTERM", () => shutdown("SIGTERM"));
        process.on("SIGINT", () => shutdown("SIGINT"));
    } catch (error) {
        console.error("Startup error:", error);
        process.exit(1);
    }
}

startServer();


const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { Pool } = require("pg");
const { createClient } = require("redis");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// PostgreSQL connection
const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

// Redis connection =? {}
const redisClient = createClient({
    url: process.env.REDIS_URL
});

redisClient.on("error", (error) => {
    console.error("Redis Error:", error);
});

// Existing API
app.get("/", (req, res) => {
    res.json({
        message: "Node.js Backend is running!"
    });
});

app.get("/api/hello", (req, res) => {
    res.json({
        success: true,
        message: "Hello from Node.js Backend!"
    });
});

// Health check
app.get("/api/health", async (req, res) => {
    try {
        await pool.query("SELECT 1");
        await redisClient.ping();

        res.json({
            success: true,
            backend: "Connected",
            postgres: "Connected",
            redis: "Connected"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// PostgreSQL test
app.get("/api/db-test", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT NOW() AS current_time"
        );

        res.json({
            success: true,
            database: "PostgreSQL",
            result: result.rows[0]
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Redis test
app.get("/api/redis-test", async (req, res) => {
    try {
        await redisClient.set("docker_test", "Redis is working!");

        const value = await redisClient.get("docker_test");

        res.json({
            success: true,
            redis: value
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        await pool.query("SELECT 1");
        console.log("PostgreSQL connected!");

        await redisClient.connect();
        console.log("Redis connected!");

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Backend running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Startup error:", error);
        process.exit(1);
    }
}

startServer();

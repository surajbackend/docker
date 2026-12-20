const express = require("express");
const cors = require("cors");
const routes = require("./routes");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    res.json({ success: true, message: "Node.js backend is running!" });
});

app.get("/api/hello", (req, res) => {
    res.json({ success: true, message: "Hello from Node.js Backend!" });
});

app.get("/api/health", async (req, res, next) => {
    try {
        const { pool } = require("./config/database");
        const { redisClient } = require("./config/redis");

        await pool.query("SELECT 1");
        await redisClient.ping();

        res.json({
            success: true,
            backend: "Connected",
            postgres: "Connected",
            redis: "Connected"
        });
    } catch (error) {
        next(error);
    }
});

app.get("/api/db-test", async (req, res, next) => {
    try {
        const { pool } = require("./config/database");
        const result = await pool.query("SELECT NOW() AS current_time");
        res.json({ success: true, database: "PostgreSQL", result: result.rows[0] });
    } catch (error) {
        next(error);
    }
});

app.get("/api/redis-test", async (req, res, next) => {
    try {
        const { redisClient } = require("./config/redis");
        await redisClient.set("docker_test", "Redis is working!");
        const value = await redisClient.get("docker_test");
        res.json({ success: true, redis: value });
    } catch (error) {
        next(error);
    }
});

app.use("/api", routes);

app.use((req, res) => {
    res.status(404).json({ success: false, message: "Route not found." });
});

app.use((err, req, res, next) => {
    console.error(err);

    const statusCode = Number.isInteger(err.statusCode) ? err.statusCode : 500;
    res.status(statusCode).json({
        success: false,
        message: statusCode === 500 ? "Internal server error." : err.message
    });
});

module.exports = app;

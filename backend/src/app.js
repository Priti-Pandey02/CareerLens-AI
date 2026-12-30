const express = require("express");
const cors = require("cors");
const analysisRoutes = require("./routes/analysisRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();

const corsOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(",")
          .map((origin) => origin.trim())
          .filter(Boolean)
    : null;

// Middleware
app.use(cors(corsOrigins ? { origin: corsOrigins } : undefined));
app.use(express.json());

// Health check route
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "CareerLens AI Backend is running!"
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/analysis", analysisRoutes);

module.exports = app;
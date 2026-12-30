require("dotenv").config();

const dns = require("dns");

if (process.env.DNS_SERVERS) {
    const dnsServers = process.env.DNS_SERVERS
        .split(",")
        .map((server) => server.trim())
        .filter(Boolean);

    if (dnsServers.length > 0) {
        dns.setServers(dnsServers);
    }
}

const mongoose = require("mongoose");
const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;
const MAX_DB_RETRIES = 5;
const RETRY_DELAY_MS = 3000;

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function connectWithRetry() {
    for (let attempt = 1; attempt <= MAX_DB_RETRIES; attempt += 1) {
        try {
            console.log(
                `Connecting to MongoDB (attempt ${attempt}/${MAX_DB_RETRIES})...`
            );
            await connectDB();
            return;
        } catch (error) {
            console.error(
                `MongoDB connection attempt ${attempt}/${MAX_DB_RETRIES} failed: ${error.message}`
            );

            if (attempt < MAX_DB_RETRIES) {
                console.log(
                    `Retrying MongoDB connection in ${RETRY_DELAY_MS / 1000} seconds...`
                );
                await sleep(RETRY_DELAY_MS);
            }
        }
    }

    throw new Error(
        `Could not connect to MongoDB after ${MAX_DB_RETRIES} attempts.`
    );
}

async function startServer() {
    try {
        await connectWithRetry();

        const server = app.listen(PORT, () => {
            console.log(`CareerLens AI server running on port ${PORT}`);
        });

        const shutdown = (signal) => {
            console.log(`${signal} received. Closing CareerLens AI server...`);
            server.close(async () => {
                try {
                    await mongoose.connection.close();
                    console.log("MongoDB connection closed.");
                    process.exit(0);
                } catch (err) {
                    console.error("Error closing MongoDB connection:", err.message);
                    process.exit(1);
                }
            });
        };

        process.on("SIGTERM", () => shutdown("SIGTERM"));
        process.on("SIGINT", () => shutdown("SIGINT"));
    } catch (error) {
        console.error("Failed to start CareerLens AI server:", error.message);
        process.exit(1);
    }
}

startServer();
const mongoose = require("mongoose");

/**
 * Connects to MongoDB Atlas using the MONGODB_URI environment variable.
 * Never logs the connection string or embedded credentials.
 */
async function connectDB() {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
        throw new Error(
            "MONGODB_URI is not defined. Please set it in your backend/.env file."
        );
    }

    try {
        const conn = await mongoose.connect(mongoUri, {
            serverSelectionTimeoutMS: 10000
        });
        console.log(`MongoDB connected: ${conn.connection.host}`);
        return conn;
    } catch (error) {
        console.error(`MongoDB connection error: ${error.message}`);
        throw error;
    }
}

module.exports = connectDB;

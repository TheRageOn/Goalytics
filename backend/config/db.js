/*
 * Database Configuration
 * Establishes MongoDB connection using Mongoose with error handling.
 */

const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.log("⚠️  Database connection failed");
    console.log(error.message);
    console.log("⚠️  Server will continue without database (development mode)");
    console.log("⚠️  Install MongoDB or use MongoDB Atlas for full functionality");
    
    // Don't exit in development - allow server to start
    // process.exit(1);
  }
};

module.exports = connectDB;

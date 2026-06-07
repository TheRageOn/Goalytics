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
    console.log("Database connection failed");
    console.log(error.message);

    process.exit(1);
  }
};

module.exports = connectDB;

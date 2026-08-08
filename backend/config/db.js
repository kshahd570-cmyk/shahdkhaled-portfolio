const mongoose = require("mongoose");

/**
 * Connects to MongoDB using the connection string from the .env file.
 * Called once when the server starts. If the connection fails,
 * the process exits so the server does not run without a database.
 */
const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.error(
      "ERROR: MONGO_URI is missing. Copy backend/.env.example to backend/.env and add your MongoDB connection string."
    );
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`MongoDB connection error: ${err.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;

const mongoose = require("mongoose");

async function dbConnect() {
  const uri = process.env.MONGO_URL;
  if (!uri) throw new Error("MONGO_URL is not configured");
  // Mongoose shares the default connection and handles concurrent calls.
  return mongoose.connect(uri);
}

module.exports = dbConnect;

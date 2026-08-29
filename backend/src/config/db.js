import mongoose from "mongoose";
import "dotenv/config";

export async function connectDatabase(MONGODB_URI) {
  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is required.");
  }

  mongoose.connection.on("error", (error) => {
    console.error(`MongoDB connection error: ${error.message}`);
  });

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5001 });
  console.log(`Connected to MongoDB (${mongoose.connection.name})`);
}

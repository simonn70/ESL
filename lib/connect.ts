/* eslint-disable @typescript-eslint/no-explicit-any */

import mongoose from "mongoose";

// Use environment variable or fallback to hardcoded value
const MONGODB_URL = process.env.MONGODB_URL || "mongodb+srv://simonadjei70:kanasset@cluster0.zn12f.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";

let isConnected = false; // Track connection status

export const connectToDB = async () => {
  // Check if already connected
  if (isConnected && mongoose.connection.readyState === 1) {
    console.log("MongoDB is already connected");
    return;
  }

  if (!MONGODB_URL) {
    throw new Error("MONGODB_URL is missing");
  }

  try {
    const connection = await mongoose.connect(MONGODB_URL, {
      dbName: "testing-mentee",
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    isConnected = true; // Set the connection status
    console.log(`MongoDB connected successfully to ${connection.connection.host}`);
    
    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
      isConnected = false;
    });

    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB disconnected');
      isConnected = false;
    });

  } catch (error: any) {
    console.error("Error connecting to MongoDB:", error.message);
    isConnected = false;
    throw new Error("Failed to connect to MongoDB");
  }
};

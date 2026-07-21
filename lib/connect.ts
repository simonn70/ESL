/* eslint-disable @typescript-eslint/no-explicit-any */

import mongoose from "mongoose";

let isConnected = false; // Track connection status

export const connectToDB = async () => {
  // Check if already connected
  if (isConnected && mongoose.connection.readyState === 1) {
    console.log("MongoDB is already connected");
    return;
  }

  const mongoUrl = process.env.MONGODB_URL;
  if (!mongoUrl) {
    throw new Error("MONGODB_URL is missing");
  }

  try {
    const connection = await mongoose.connect(mongoUrl, {
      dbName: process.env.MONGODB_DB_NAME || "stempass",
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

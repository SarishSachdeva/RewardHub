import mongoose from "mongoose";

// Cache the connection on global so hot reloads and serverless invocations
// reuse one connection instead of opening a new one per request.
let cached = global.mongooseCache;

export async function connectDB() {
  if (cached?.conn) return cached.conn;
  if (!cached) {
    cached = global.mongooseCache = { conn: null, promise: null };
  }
  if (!cached.promise) {
    cached.promise = mongoose.connect(process.env.MONGODB_URI);
  }
  try {
    cached.conn = await cached.promise;
  } catch (err) {
    // Clear the cache so the next request retries instead of reusing a dead promise.
    cached.promise = null;
    cached.conn = null;
    throw err;
  }
  return cached.conn;
}

// Runs work(session) inside a transaction and always ends the session.
// Transactions need a replica set; Atlas clusters are replica sets by default.
export async function withTransaction(work) {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
}

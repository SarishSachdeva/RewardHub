import { connection } from "next/server";
import { connectDB } from "./db";

// Throw this anywhere in a route to return a specific status and message.
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Wraps every route handler: connects to the DB, runs the handler, and
// turns errors into JSON { message } responses so routes stay one-liners.
export function handler(fn) {
  return async (req, ctx) => {
    // Wrapped routes read and write live data, so they must run per request
    // instead of being prerendered at build time.
    await connection();
    try {
      await connectDB();
      return await fn(req, ctx);
    } catch (err) {
      if (err instanceof ApiError) {
        return Response.json({ message: err.message }, { status: err.status });
      }
      if (err.name === "ValidationError") {
        const first = Object.values(err.errors)[0];
        return Response.json(
          { message: first?.message || "Invalid data" },
          { status: 400 }
        );
      }
      if (err.name === "CastError") {
        return Response.json({ message: "Invalid id" }, { status: 400 });
      }
      if (err.code === 11000) {
        return Response.json({ message: "Already exists" }, { status: 409 });
      }
      console.error(err);
      return Response.json(
        { message: "Something went wrong" },
        { status: 500 }
      );
    }
  };
}

import { NextResponse } from "next/server";
import { MongoClient, ObjectId } from "mongodb";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";

let clientPromise;
export async function getDb() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not configured");
  if (!clientPromise) {
    const client = new MongoClient(process.env.MONGODB_URI);
    clientPromise = client.connect();
  }
  const client = await clientPromise;
  return client.db(process.env.MONGODB_DB || "immunitrack");
}
const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET || "development-only-change-this-secret");
export async function setSession(response, user) {
  const token = await new SignJWT({ sub: String(user._id), role: user.role, email: user.email, name: user.name })
    .setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("7d").sign(secret());
  response.cookies.set("immunitrack_session", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
}
export async function getSession(request) {
  const token = request.cookies.get("immunitrack_session")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    const db = await getDb();
    const user = await db.collection("users").findOne({ _id: new ObjectId(String(payload.sub)), status: { $ne: "disabled" } }, { projection: { passwordHash: 0, password: 0 } });
    if (!user) return null;
    return { ...user, _id: String(user._id), role: user.role || "parent" };
  } catch { return null; }
}
export function publicUser(user) {
  return { id: String(user._id), name: user.name, email: user.email, role: user.role || "parent", facility: user.facility || "" };
}
export function jsonError(message, status=400) {
  return Response.json({ error: message }, { status });
}
export { bcrypt, ObjectId };

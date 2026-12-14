import { NextResponse } from "next/server";
import { getDb, bcrypt, setSession, publicUser } from "../../../../lib/immunitrack-auth";
export async function POST(request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const role = body.role === "health_worker" ? "health_worker" : "parent";
    const facility = String(body.facility || "").trim().slice(0, 160);
    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 10) {
      return NextResponse.json({ error: "Enter your name, a valid email, and a password with at least 10 characters." }, { status: 400 });
    }
    const db = await getDb();
    if (await db.collection("users").findOne({ email })) return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    const user = { name, email, role, facility, passwordHash: await bcrypt.hash(password, 12), status: "active", createdAt: new Date() };
    const result = await db.collection("users").insertOne(user);
    user._id = result.insertedId;
    const response = NextResponse.json({ user: publicUser(user) }, { status: 201 });
    await setSession(response, user);
    return response;
  } catch (error) {
    console.error("Registration failed", error);
    return NextResponse.json({ error: "We couldn't create your account right now. Please try again." }, { status: 500 });
  }
}

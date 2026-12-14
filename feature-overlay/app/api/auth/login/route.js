import { NextResponse } from "next/server";
import { getDb, bcrypt, setSession, publicUser } from "../../../../lib/immunitrack-auth";
export async function POST(request) {
  try {
    const { email: rawEmail, password } = await request.json();
    const email = String(rawEmail || "").trim().toLowerCase();
    const db = await getDb();
    let user = await db.collection("users").findOne({ email });
    const bootstrapEmail = String(process.env.BOOTSTRAP_ADMIN_EMAIL || "").trim().toLowerCase();
    const bootstrapPassword = process.env.BOOTSTRAP_ADMIN_PASSWORD || "";
    if (email && email === bootstrapEmail && bootstrapPassword && password === bootstrapPassword) {
      if (!user || user.role !== "admin") {
        const update = { name: user?.name || "ImmuniTrack Administrator", email, role: "admin", status: "active", updatedAt: new Date() };
        if (user) await db.collection("users").updateOne({ _id: user._id }, { $set: update });
        else { const result = await db.collection("users").insertOne({ ...update, createdAt: new Date() }); user = { ...update, _id: result.insertedId }; }
        user = await db.collection("users").findOne({ email });
      }
      const response = NextResponse.json({ user: publicUser(user) });
      await setSession(response, user);
      return response;
    }
    if (!user || user.status === "disabled" || !(await bcrypt.compare(String(password || ""), user.passwordHash || user.password || ""))) {
      return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    }
    const response = NextResponse.json({ user: publicUser(user) });
    await setSession(response, user);
    return response;
  } catch (error) {
    console.error("Login failed", error);
    return NextResponse.json({ error: "Unable to sign in right now. Please try again." }, { status: 500 });
  }
}

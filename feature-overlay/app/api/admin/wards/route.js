import { getDb, getSession, ObjectId } from "../../../../lib/immunitrack-auth";
export async function GET(request) {
  const user = await getSession(request);
  if (!user) return Response.json({ error: "Please sign in." }, { status: 401 });
  if (user.role !== "admin") return Response.json({ error: "Administrator access required." }, { status: 403 });
  const db = await getDb();
  const wards = await db.collection("wards").find({}).sort({ createdAt: -1 }).limit(1000).toArray();
  const users = await db.collection("users").find({}, { projection: { passwordHash: 0, password: 0 } }).sort({ createdAt: -1 }).limit(1000).toArray();
  return Response.json({
    wards: wards.map(w => ({ ...w, _id: String(w._id), ownerId: String(w.ownerId) })),
    users: users.map(u => ({ id: String(u._id), name: u.name, email: u.email, role: u.role || "parent", facility: u.facility || "", createdAt: u.createdAt }))
  });
}

import { getDb, getSession, ObjectId } from "../../../../lib/immunitrack-auth";

export async function PATCH(request, { params }) {
  const user = await getSession(request);
  if (!user) return Response.json({ error: "Please sign in." }, { status: 401 });
  try {
    const resolved = await params;
    const id = String(resolved.id || "");
    if (!ObjectId.isValid(id)) return Response.json({ error: "Invalid child record." }, { status: 400 });
    const db = await getDb();
    const ward = await db.collection("wards").findOne({ _id: new ObjectId(id) });
    if (!ward) return Response.json({ error: "Child record not found." }, { status: 404 });
    if (user.role !== "admin" && String(ward.ownerId) !== user._id) {
      return Response.json({ error: "You can only update records you added." }, { status: 403 });
    }
    const body = await request.json();
    const set = { updatedAt: new Date() };
    for (const field of ["nutrition", "development", "medicalNotes", "allergies", "bloodGroup", "facility", "location"]) {
      if (typeof body[field] === "string") set[field] = body[field].trim().slice(0, 3000);
    }
    const push = {};
    for (const field of ["immunizations", "growthRecords", "followUps"]) {
      if (Array.isArray(body[field]) && body[field].length) {
        push[field] = { $each: body[field].slice(0, 50).map(item => ({ note: String(item.note || "").slice(0, 1000), recordedAt: String(item.recordedAt || new Date().toISOString().slice(0, 10)) })) };
      }
    }
    const update = { $set: set };
    if (Object.keys(push).length) update.$push = push;
    await db.collection("wards").updateOne({ _id: new ObjectId(id) }, update);
    const updated = await db.collection("wards").findOne({ _id: new ObjectId(id) });
    return Response.json({ ward: { ...updated, _id: String(updated._id), ownerId: String(updated.ownerId) } });
  } catch (error) {
    console.error("Ward update failed", error);
    return Response.json({ error: "Could not update this child's record. Please try again." }, { status: 500 });
  }
}

import { getDb, getSession, ObjectId } from "../../../lib/immunitrack-auth";
export async function GET(request) {
  const user = await getSession(request);
  if (!user) return Response.json({ error: "Please sign in." }, { status: 401 });
  const db = await getDb();
  const query = user.role === "admin" ? {} : { ownerId: new ObjectId(user._id) };
  const wards = await db.collection("wards").find(query).sort({ updatedAt: -1, createdAt: -1 }).limit(500).toArray();
  return Response.json({ wards: wards.map(w => ({ ...w, _id: String(w._id), ownerId: String(w.ownerId) })) });
}
export async function POST(request) {
  const user = await getSession(request);
  if (!user) return Response.json({ error: "Please sign in." }, { status: 401 });
  try {
    const b = await request.json();
    const name = String(b.name || "").trim();
    const dob = String(b.dateOfBirth || "").trim();
    if (name.length < 2 || !dob || Number.isNaN(Date.parse(dob))) return Response.json({ error: "Enter the child's name and a valid date of birth." }, { status: 400 });
    const ward = {
      name: name.slice(0,120), dateOfBirth: dob, sex: ["Female","Male","Prefer not to say"].includes(b.sex) ? b.sex : "Prefer not to say",
      guardianName: String(b.guardianName || user.name).trim().slice(0,120),
      facility: String(b.facility || user.facility || "").trim().slice(0,160),
      location: String(b.location || "").trim().slice(0,160),
      bloodGroup: String(b.bloodGroup || "").trim().slice(0,10),
      allergies: String(b.allergies || "").trim().slice(0,1000),
      medicalNotes: String(b.medicalNotes || "").trim().slice(0,3000),
      immunizations: Array.isArray(b.immunizations) ? b.immunizations.slice(0,100) : [],
      growthRecords: Array.isArray(b.growthRecords) ? b.growthRecords.slice(0,100) : [],
      nutrition: String(b.nutrition || "").trim().slice(0,2000),
      development: String(b.development || "").trim().slice(0,2000),
      followUps: Array.isArray(b.followUps) ? b.followUps.slice(0,100) : [],
      ownerId: new ObjectId(user._id), ownerName: user.name, ownerEmail: user.email,
      createdAt: new Date(), updatedAt: new Date()
    };
    const result = await (await getDb()).collection("wards").insertOne(ward);
    return Response.json({ ward: { ...ward, _id: String(result.insertedId), ownerId: user._id } }, { status: 201 });
  } catch (error) {
    console.error("Ward save failed", error);
    return Response.json({ error: "Could not save this child's record. Please try again." }, { status: 500 });
  }
}

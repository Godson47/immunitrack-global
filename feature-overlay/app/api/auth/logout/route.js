export async function POST() {
  const response = Response.json({ ok: true });
  response.cookies.set("immunitrack_session", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
  return response;
}

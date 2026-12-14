import { getSession, publicUser } from "../../../../lib/immunitrack-auth";
export async function GET(request) {
  const user = await getSession(request);
  return Response.json({ user: user ? publicUser(user) : null });
}

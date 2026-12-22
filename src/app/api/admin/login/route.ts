import { cookies } from "next/headers";
import { ADMIN_COOKIE, adminTokenFor, isAdminRequest, passwordMatches } from "@/lib/admin";

export const dynamic = "force-dynamic";

// Session check used by the admin page.
export async function GET() {
  return Response.json({ authed: await isAdminRequest() });
}

// Password login: on success stores a hashed token in an httpOnly cookie.
export async function POST(request: Request) {
  let password = "";
  try {
    const body = (await request.json()) as { password?: unknown };
    password = typeof body.password === "string" ? body.password : "";
  } catch {
    return Response.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }

  if (!passwordMatches(password)) {
    return Response.json({ ok: false, error: "Wrong password" }, { status: 401 });
  }

  const jar = await cookies();
  jar.set(ADMIN_COOKIE, adminTokenFor(password), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return Response.json({ ok: true });
}

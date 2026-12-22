import "server-only";

import { createHash, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "noor_admin";

function sha(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

// The cookie stores a hash derived from the admin password, never the password itself.
export function adminTokenFor(password: string) {
  return sha(`noor-al-islam-admin:${password}`);
}

export function passwordMatches(input: string) {
  const expected = process.env.ADMIN_PASSWORD ?? "";
  if (!expected || !input) return false;
  const a = Buffer.from(sha(input));
  const b = Buffer.from(sha(expected));
  return timingSafeEqual(a, b);
}

export async function isAdminRequest(): Promise<boolean> {
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (!password) return false;
  const jar = await cookies();
  const token = jar.get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  const a = Buffer.from(token);
  const b = Buffer.from(adminTokenFor(password));
  return a.length === b.length && timingSafeEqual(a, b);
}

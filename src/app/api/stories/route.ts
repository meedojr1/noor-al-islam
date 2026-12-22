import { isAdminRequest } from "@/lib/admin";
import { db } from "@/db";
import { prophetStories } from "@/db/schema";
import { listStories, parseStoryInput } from "@/lib/stories";

export const dynamic = "force-dynamic";

export async function GET() {
  const stories = await listStories();
  return Response.json({ stories });
}

export async function POST(request: Request) {
  if (!(await isAdminRequest())) {
    return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const parsed = parseStoryInput(await request.json().catch(() => null));
  if (!parsed.ok) return Response.json({ ok: false, error: parsed.error }, { status: 400 });

  try {
    const [story] = await db
      .insert(prophetStories)
      .values({ ...parsed.data, updatedAt: new Date() })
      .returning();
    return Response.json({ ok: true, story });
  } catch {
    return Response.json({ ok: false, error: "A story with this slug already exists" }, { status: 409 });
  }
}

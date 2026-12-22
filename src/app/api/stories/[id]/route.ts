import { eq } from "drizzle-orm";
import { db } from "@/db";
import { prophetStories } from "@/db/schema";
import { isAdminRequest } from "@/lib/admin";
import { parseStoryInput } from "@/lib/stories";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

function parseId(raw: string) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PUT(request: Request, { params }: Ctx) {
  if (!(await isAdminRequest())) {
    return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const id = parseId((await params).id);
  if (!id) return Response.json({ ok: false, error: "Invalid id" }, { status: 400 });

  const parsed = parseStoryInput(await request.json().catch(() => null));
  if (!parsed.ok) return Response.json({ ok: false, error: parsed.error }, { status: 400 });

  try {
    const [story] = await db
      .update(prophetStories)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(prophetStories.id, id))
      .returning();
    if (!story) return Response.json({ ok: false, error: "Not found" }, { status: 404 });
    return Response.json({ ok: true, story });
  } catch {
    return Response.json({ ok: false, error: "A story with this slug already exists" }, { status: 409 });
  }
}

export async function DELETE(_request: Request, { params }: Ctx) {
  if (!(await isAdminRequest())) {
    return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const id = parseId((await params).id);
  if (!id) return Response.json({ ok: false, error: "Invalid id" }, { status: 400 });

  await db.delete(prophetStories).where(eq(prophetStories.id, id));
  return Response.json({ ok: true });
}

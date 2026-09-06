import { requireAdminPermission } from "@/app/lib/admin-authorize";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, isStaff } from "@/app/lib/auth";
import { prisma } from "@/app/lib/db";

export const runtime = "nodejs";

const Body = z.object({
  id: z.string().uuid(),
  isPinned: z.boolean().optional(),
  body: z.string().optional(),
});

export async function POST(req: Request) {
  try { await requireAdminPermission("customers.write"); }
  catch { return Response.json({ error: "forbidden" }, { status: 403 }); }

  const user = await getSessionUser();
  if (!user || !isStaff(user.role)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  let parsed: z.infer<typeof Body>;
  try {
    parsed = Body.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  await prisma.customerNote.update({
    where: { id: parsed.id },
    data: {
      ...(parsed.isPinned !== undefined ? { isPinned: parsed.isPinned } : {}),
      ...(parsed.body !== undefined ? { body: parsed.body } : {}),
    },
  });
  return NextResponse.json({ ok: true });
}

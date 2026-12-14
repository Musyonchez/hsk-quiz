import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/auth";
import { prisma } from "@/lib/db";

// docs/65 finding 4 — the sender's own way out of a pending outgoing
// request, mirroring accept/ignore's pattern exactly. The one real
// difference: ownership is the SENDER (userId), not the receiver (friendId)
// like accept/ignore check, and the row is deleted rather than status-
// updated — a cancelled request shouldn't leave a permanent row blocking a
// future re-request the way a resolved accept/ignore intentionally does.
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }

  const { id } = await params;
  const requestId = Number(id);
  if (!Number.isInteger(requestId)) {
    return NextResponse.json({ error: "Invalid request id." }, { status: 400 });
  }

  const row = await prisma.friendship.findUnique({ where: { id: requestId } });
  if (!row) {
    return NextResponse.json({ error: "No such request." }, { status: 404 });
  }
  // Only the sender of a request may cancel it.
  if (row.userId !== user.id) {
    return NextResponse.json({ error: "Not your request to cancel." }, { status: 403 });
  }
  if (row.status !== "pending") {
    return NextResponse.json({ error: "Request already resolved." }, { status: 400 });
  }

  await prisma.friendship.delete({ where: { id: requestId } });
  return NextResponse.json({ ok: true });
}

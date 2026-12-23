import { NextRequest, NextResponse } from "next/server"
import { currentUserId, forwardToWriting, signInRequired } from "@/lib/writing/backend"

export async function POST(req: NextRequest) {
  const userId = await currentUserId()
  if (!userId) return signInRequired()

  const body = await req.json().catch(() => null)
  if (!body) return NextResponse.json({ error: "Invalid request" }, { status: 400 })

  return forwardToWriting("action", userId, { thread_id: body.thread_id, action: body.action })
}

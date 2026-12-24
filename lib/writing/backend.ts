import { createHmac } from "crypto"
import { NextResponse } from "next/server"
import { auth } from "@/auth"

const PYTHON = process.env.PYTHON_API_URL ?? "http://localhost:8000"

const TOKEN_TTL_SECONDS = 60

/**
 * Short-lived token that tells the Python API which signed-in user a request is for.
 * Format: "<expiry>.<userId>.<hex HMAC>". Verified in api/security.py — change both together.
 */
export function signUserToken(userId: string, now = Date.now()): string {
  const secret = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET
  if (!secret) throw new Error("AUTH_SECRET is not set")
  const payload = `${Math.floor(now / 1000) + TOKEN_TTL_SECONDS}.${userId}`
  const signature = createHmac("sha256", secret).update(`janeduck-writing-v1:${payload}`).digest("hex")
  return `${payload}.${signature}`
}

/** The signed-in user's id, or null. */
export async function currentUserId(): Promise<string | null> {
  const session = await auth()
  return session?.user?.id ?? null
}

export function signInRequired() {
  return NextResponse.json({ error: "Please sign in to use Writing." }, { status: 401 })
}

/** Call the Python API on behalf of a signed-in user. Throws if it can't be reached. */
export async function callPython(path: string, userId: string, body: unknown): Promise<Response> {
  const res = await fetch(`${PYTHON}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // Not "Authorization": fetch drops that header when a redirect changes the domain.
      "X-JaneDuck-User": signUserToken(userId),
    },
    body: JSON.stringify(body),
    cache: "no-store",
  })
  if (res.status === 401) {
    // The user is signed in, so this is a server setup problem (different AUTH_SECRET), not theirs.
    throw new Error("Python API rejected the user token — check AUTH_SECRET on both sides")
  }
  return res
}

/** Forward a request to the Python writing API and pass its answer on. */
export async function forwardToWriting(path: "start" | "submit" | "action", userId: string, body: unknown) {
  try {
    const res = await callPython(`/writing/${path}`, userId, body)
    return NextResponse.json(await res.json(), { status: res.status })
  } catch (err) {
    console.error("[writing] Python API call failed:", err)
    return NextResponse.json({ error: "Writing is unavailable right now." }, { status: 503 })
  }
}

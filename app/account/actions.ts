"use server"

import { auth, signOut } from "@/auth"
import { callPython } from "@/lib/writing/backend"

/** Delete everything stored for the signed-in user, then sign them out. */
export async function deleteAccount(): Promise<{ ok: boolean }> {
  const session = await auth()
  if (!session?.user?.id) return { ok: false }

  try {
    const res = await callPython("/account/delete", session.user.id, {})
    if (!res.ok) throw new Error(`status ${res.status}`)
  } catch (err) {
    console.error("[account] delete failed:", err)
    return { ok: false }
  }

  await signOut({ redirect: false })
  return { ok: true }
}

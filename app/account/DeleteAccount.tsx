"use client"

import { useState } from "react"
import { CONTACT_EMAIL } from "@/lib/contact"
import { deleteAccount } from "./actions"

export function DeleteAccount() {
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState("")
  const [state, setState] = useState<"idle" | "deleting" | "failed">("idle")

  async function handleDelete() {
    setState("deleting")
    const { ok } = await deleteAccount().catch(() => ({ ok: false }))
    if (!ok) {
      setState("failed")
      return
    }
    localStorage.removeItem("jd_onboarding_done")
    localStorage.removeItem("jd_display_name")
    sessionStorage.removeItem("writingQueue")
    window.location.assign("/")
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="min-h-[44px] px-4 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors"
      >
        Delete my account
      </button>
    )
  }

  return (
    <div className="space-y-3">
      <label htmlFor="confirm-delete" className="block text-sm text-gray-700">
        This can&apos;t be undone. Type <b>delete</b> to confirm.
      </label>
      <input
        id="confirm-delete"
        value={typed}
        onChange={e => setTyped(e.target.value)}
        autoComplete="off"
        autoCapitalize="none"
        className="w-full px-4 py-3 text-base bg-white border-2 border-gray-200 focus:border-red-400 focus:outline-none rounded-xl"
      />
      {state === "failed" && (
        <p role="alert" className="text-sm text-red-600">
          Something went wrong and your account was not deleted. Try again, or write to {CONTACT_EMAIL}.
        </p>
      )}
      <div className="flex gap-2">
        <button
          onClick={handleDelete}
          disabled={typed.trim().toLowerCase() !== "delete" || state === "deleting"}
          className="min-h-[44px] px-4 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors disabled:opacity-40"
        >
          {state === "deleting" ? "Deleting…" : "Delete everything"}
        </button>
        <button
          onClick={() => { setOpen(false); setTyped(""); setState("idle") }}
          disabled={state === "deleting"}
          className="min-h-[44px] px-4 text-sm text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
        >
          Keep my account
        </button>
      </div>
    </div>
  )
}

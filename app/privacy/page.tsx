import type { Metadata } from "next"
import Link from "next/link"
import { CONTACT_EMAIL } from "@/lib/contact"

export const metadata: Metadata = {
  title: "Privacy — JaneDuck",
  description: "What JaneDuck keeps about you, why, and how to delete it.",
}

const KEPT = [
  { what: "Your email address", why: "So you can sign in and we know which account is yours." },
  { what: "The name you type in", why: "So JaneDuck can greet you. You can skip it." },
  { what: "The sentences you write and the feedback you get", why: "To give you feedback and track how well you use each word." },
  { what: "Your decks, stars, ratings and progress", why: "To choose what to practise next and show your progress." },
]

const HELPERS = [
  {
    who: "Google",
    does: "Signs you in. It tells us your email, name and photo link. We save only the email; the rest stays in your browser while you are signed in. Google also turns words into audio, and for that gets only the word, not who you are.",
  },
  {
    who: "OpenAI",
    does: "Reads your sentence, the word and its meaning to write feedback, and fills in new cards. We don't send your name or email. OpenAI doesn't use this to train its AI, and normally deletes it within 30 days.",
  },
  { who: "Neon", does: "Stores our database." },
  { who: "Vercel", does: "Runs our website. Like most websites, it logs visits, including the IP address, to keep the site safe." },
]

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="bg-white rounded-2xl shadow-sm p-5 space-y-3">
      <h2 className="font-bold text-gray-800">{title}</h2>
      {children}
    </section>
  )
}

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-yellow-50">
      <div className="page-focus px-4 py-8 space-y-4 text-sm text-gray-700 leading-relaxed">
        <Link href="/" className="inline-flex items-center min-h-[44px] font-bold text-yellow-600">
          ← JaneDuck
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Your privacy</h1>
          <p className="text-gray-500">From 24 December 2026</p>
        </div>

        <Section title="The short version">
          <ul className="list-disc pl-5 space-y-1">
            <li>We keep your email, the name you type in, what you write, and your progress.</li>
            <li>An AI service reads your sentences so it can give you feedback.</li>
            <li>We show no ads and never sell your information.</li>
            <li>
              You can delete everything at any time on your{" "}
              <Link href="/account" className="text-yellow-700 underline">account page</Link>.
            </li>
          </ul>
        </Section>

        <Section title="What we keep, and why">
          <dl className="space-y-3">
            {KEPT.map(({ what, why }) => (
              <div key={what}>
                <dt className="font-semibold text-gray-800">{what}</dt>
                <dd>{why}</dd>
              </div>
            ))}
          </dl>
          <p>
            We don&apos;t ask for your school, address, phone number or photo. Please leave these, and other people&apos;s full
            names, out of your sentences.
          </p>
          <p>
            If you don&apos;t sign in, you can still flip cards. We don&apos;t save your progress. Your browser remembers the name you
            type in, and nobody else sees it.
          </p>
        </Section>

        <Section title="Who helps us run JaneDuck">
          <dl className="space-y-3">
            {HELPERS.map(({ who, does }) => (
              <div key={who}>
                <dt className="font-semibold text-gray-800">{who}</dt>
                <dd>{does}</dd>
              </div>
            ))}
          </dl>
          <p>These companies may handle your information outside Singapore, for example in the United States.</p>
        </Section>

        <Section title="How long we keep it">
          <p>
            Until you delete your account. Then we delete your profile, decks, sentences and progress straight away. Backup
            copies and visit logs disappear a little later, when they expire.
          </p>
        </Section>

        <Section title="Your choices">
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <b>Stop and delete:</b> use “Delete my account” on your{" "}
              <Link href="/account" className="text-yellow-700 underline">account page</Link>. You don&apos;t need to give a reason.
            </li>
            <li><b>See or correct what we have:</b> write to us and we will help you.</li>
          </ul>
        </Section>

        <Section title="If you are under 14">
          <p>
            Please ask a parent or guardian to read this page and agree before you sign in. Parents can write to us at any time
            to see, correct or delete their child&apos;s information.
          </p>
        </Section>

        <Section title="Cookies">
          <p>We only use the cookies needed to keep you signed in. We don&apos;t use cookies for ads or to follow you around the web.</p>
        </Section>

        <Section title="Contact us">
          <p>
            For any question about your information, write to{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-yellow-700 underline break-all">{CONTACT_EMAIL}</a>. If we change
            this page, we will update the date at the top.
          </p>
        </Section>
      </div>
    </main>
  )
}

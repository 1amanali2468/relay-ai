import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck, FileText, Workflow } from "lucide-react";

const LEGAL_DOCS = {
  privacy: {
    title: "Privacy Policy",
    subtitle: "How Relay AI collects, uses, and protects your data.",
    icon: ShieldCheck,
    updatedAt: "December 13, 2026",
    sections: [
      {
        heading: "1. Information We Collect",
        body: "When you sign in with Google via Firebase Authentication, Relay AI stores your basic profile information (name, email address, and profile photo) and account credit balance. If you choose to connect optional integrations such as Gmail or Google Calendar, we store encrypted OAuth tokens solely to perform actions you request.",
      },
      {
        heading: "2. How We Use Google Workspace Data",
        body: "Relay AI uses Gmail and Google Calendar permissions exclusively to read emails, list calendar events, send emails, or create events when explicitly instructed by you. Sensitive actions such as sending an email or creating a calendar event require your explicit confirmation on an approval card before execution.",
      },
      {
        heading: "3. Data Protection & Third-Party Processing",
        body: "OAuth tokens are encrypted at rest using AES-256-GCM. Prompts and agent messages are processed through configured AI providers (such as Groq, Google Gemini, and Tavily) strictly to generate responses for your session. Relay AI does not sell user data or use Google Workspace data to train generalized AI models.",
      },
      {
        heading: "4. Revoking Access & Contact",
        body: "You can disconnect your Google account at any time from the Integrations page in Relay AI or from your Google Account permissions settings. For privacy questions, contact support@relayai.com.",
      },
    ],
  },
  terms: {
    title: "Terms of Service",
    subtitle: "Rules and conditions for using Relay AI.",
    icon: FileText,
    updatedAt: "December 13, 2026",
    sections: [
      {
        heading: "1. Acceptance of Terms",
        body: "By accessing or using Relay AI, you agree to be bound by these Terms of Service and our Privacy Policy. If you do not agree, please discontinue use of the service.",
      },
      {
        heading: "2. Account & Usage Credits",
        body: "New accounts receive starter credits to evaluate chat and agent workflows. Additional credits may be purchased through Razorpay. Credits are consumed when AI responses or approved agent actions complete.",
      },
      {
        heading: "3. User Responsibility & Connected Accounts",
        body: "You are responsible for reviewing AI-generated drafts, emails, calendar events, and actions before approving them. Relay AI acts as an assistant and executes external actions only upon your request and approval.",
      },
      {
        heading: "4. Service Availability & Support",
        body: "Relay AI is provided on an 'as-is' and 'as-available' basis. We may update or modify features at any time. For support inquiries, reach out to support@relayai.com.",
      },
    ],
  },
};

/**
 * Public legal page rendering either Privacy Policy or Terms of Service.
 */
export default function Legal({ type = "privacy" }) {
  const doc = LEGAL_DOCS[type] || LEGAL_DOCS.privacy;
  const Icon = doc.icon;

  return (
    <div className="relative min-h-dvh bg-[radial-gradient(ellipse_80%_50%_at_50%_0%,#2b2f3a_0%,#191b21_55%,#121317_100%)] px-4 py-10 text-white sm:px-8">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.35)_100%)]"
      />

      <div className="relative z-10 mx-auto max-w-3xl space-y-8">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-sm text-zinc-300 transition hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Relay AI
          </Link>

          <Link to="/" className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-lg bg-white text-zinc-900">
              <Workflow size={17} />
            </span>
            <span className="text-sm font-medium tracking-tight text-zinc-100">
              Relay AI
            </span>
          </Link>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl sm:p-8">
          <div className="mb-6 flex items-start gap-4 border-b border-white/10 pb-6">
            <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-zinc-900">
              <Icon size={20} />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                {doc.title}
              </h1>
              <p className="mt-1 text-sm text-zinc-400">{doc.subtitle}</p>
              <p className="mt-2 text-xs text-zinc-500">
                Last updated: {doc.updatedAt}
              </p>
            </div>
          </div>

          <div className="space-y-6">
            {doc.sections.map((section) => (
              <section key={section.heading} className="space-y-2">
                <h2 className="text-base font-medium text-white">
                  {section.heading}
                </h2>
                <p className="text-sm leading-6 text-zinc-300">{section.body}</p>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

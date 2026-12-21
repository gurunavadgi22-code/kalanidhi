import Link from "next/link";
import { MailCheck } from "lucide-react";

export default function VerifyEmailPage() {
  return (
    <div className="mx-auto max-w-md py-8">
      <div className="space-y-4 rounded-[2rem] border border-[#E5DACA] bg-white p-8 text-center shadow-sm">
        <MailCheck className="mx-auto h-14 w-14 text-[#1F3A5F]" />
        <h1 className="font-display text-3xl font-bold text-[#2B1D14]">Email Verification</h1>
        <p className="text-sm leading-relaxed text-[#685547]">
          When SMTP email delivery (<code>SMTP_HOST</code> or <code>RESEND_API_KEY</code>) is configured on the server, verification links are emailed automatically. Your account remains usable during the Belagavi pilot.
        </p>
        <Link
          href="/login"
          className="inline-flex min-h-12 items-center rounded-full bg-[#B85A3A] px-6 text-sm font-bold text-white"
        >
          Continue to Login
        </Link>
      </div>
    </div>
  );
}

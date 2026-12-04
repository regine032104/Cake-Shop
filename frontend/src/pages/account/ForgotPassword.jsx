import { useState } from "react";
import { Link } from "react-router-dom";
import { MailCheck } from "lucide-react";
import api, { errorMessage } from "../../lib/api";
import { useSeo } from "../../lib/seo";
import { Field } from "../../components/ui";
import AuthShell from "./AuthShell";

export default function ForgotPassword() {
  useSeo({ title: "Reset your password", noindex: true });
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { data } = await api.post("/forgot-password", { email });
      setSent(data.message);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Account help"
      title="Forgot your password?"
      footer={
        <Link to="/login" className="link-underline text-berry">
          ← Back to sign in
        </Link>
      }
    >
      {sent ? (
        <div role="status" className="rounded-sm bg-paper p-6">
          <MailCheck className="text-berry" />
          <p className="mt-4 font-display text-xl">Check your inbox</p>
          <p className="mt-2 text-sm text-cocoa-soft">{sent} The link expires in 60 minutes.</p>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <p className="text-cocoa-soft">Enter the email on your account and we'll send a link to choose a new password.</p>
          <Field label="Email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
          <button className="btn btn-primary w-full" disabled={busy}>
            {busy ? "Sending…" : "Send reset link"}
          </button>
        </form>
      )}
    </AuthShell>
  );
}

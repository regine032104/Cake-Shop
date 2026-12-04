import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import api, { errorMessage, fieldErrors } from "../../lib/api";
import { useSeo } from "../../lib/seo";
import { Field } from "../../components/ui";
import AuthShell from "./AuthShell";
import { PasswordField, StrengthMeter } from "../../components/ui/Password";

export default function ResetPassword() {
  useSeo({ title: "Choose a new password", noindex: true });
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: params.get("email") || "", password: "", password_confirmation: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const token = params.get("token");

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const { data } = await api.post("/reset-password", { ...form, token });
      toast.success(data.message || "Password updated. Please sign in.");
      navigate("/login", { replace: true });
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (!token) {
    return (
      <AuthShell eyebrow="Account help" title="This link is incomplete">
        <p className="text-cocoa-soft">Please open the link from your email again, or request a new one.</p>
        <Link to="/forgot-password" className="btn btn-primary mt-6">
          Request a new link
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell eyebrow="Account help" title="Choose a new password">
      <form onSubmit={submit} className="space-y-5" noValidate>
        <Field label="Email" type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
        <div>
          <PasswordField id="new-pw" label="New password" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} error={errors.password} />
          <StrengthMeter value={form.password} />
        </div>
        <PasswordField id="new-pw2" label="Confirm new password" autoComplete="new-password" value={form.password_confirmation} onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })} error={errors.password_confirmation} />
        <button className="btn btn-primary w-full" disabled={busy}>
          {busy ? "Saving…" : "Update password"}
        </button>
      </form>
    </AuthShell>
  );
}

import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { errorMessage, fieldErrors } from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import { useSeo } from "../../lib/seo";
import { Field } from "../../components/ui";
import AuthShell from "./AuthShell";
import { PasswordField, StrengthMeter } from "../../components/ui/Password";

export default function Register() {
  useSeo({ title: "Create an account", noindex: true });
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ first_name: "", last_name: "", email: "", phone_number: "", password: "", password_confirmation: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  if (user) return <Navigate to="/account" replace />;

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.password_confirmation) {
      setErrors({ password_confirmation: "Passwords don't match." });
      return;
    }
    setBusy(true);
    setErrors({});
    try {
      const u = await register({ ...form, phone_number: form.phone_number || null });
      toast.success(`Welcome, ${u.first_name}!`);
      navigate(location.state?.from || "/account", { replace: true });
    } catch (err) {
      setErrors(fieldErrors(err));
      if (!err.response?.data?.errors) toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Join the studio"
      title="Create your account"
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="link-underline font-semibold text-berry">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2" noValidate>
        <Field label="First name" required autoComplete="given-name" value={form.first_name} onChange={set("first_name")} error={errors.first_name} />
        <Field label="Last name" required autoComplete="family-name" value={form.last_name} onChange={set("last_name")} error={errors.last_name} />
        <Field className="sm:col-span-2" label="Email" type="email" required autoComplete="email" value={form.email} onChange={set("email")} error={errors.email} />
        <Field className="sm:col-span-2" label="Mobile number (optional)" type="tel" autoComplete="tel" value={form.phone_number} onChange={set("phone_number")} error={errors.phone_number} />
        <div className="sm:col-span-2">
          <PasswordField id="reg-password" autoComplete="new-password" value={form.password} onChange={set("password")} error={errors.password} />
          <StrengthMeter value={form.password} />
        </div>
        <div className="sm:col-span-2">
          <PasswordField id="reg-confirm" label="Confirm password" autoComplete="new-password" value={form.password_confirmation} onChange={set("password_confirmation")} error={errors.password_confirmation} />
        </div>
        <p className="text-xs text-cocoa-soft sm:col-span-2">
          By creating an account you agree to our{" "}
          <Link to="/terms" className="underline">
            terms
          </Link>{" "}
          and{" "}
          <Link to="/privacy" className="underline">
            privacy policy
          </Link>
          .
        </p>
        <button className="btn btn-primary sm:col-span-2" disabled={busy}>
          {busy ? "Creating your account…" : "Create account"}
        </button>
      </form>
    </AuthShell>
  );
}

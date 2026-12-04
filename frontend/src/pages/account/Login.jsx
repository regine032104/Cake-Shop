import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { errorMessage, fieldErrors } from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import { useSeo } from "../../lib/seo";
import { Field } from "../../components/ui";
import { PasswordField } from "../../components/ui/Password";
import AuthShell from "./AuthShell";

export default function Login() {
  useSeo({ title: "Sign in", noindex: true });
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const from = location.state?.from;

  if (user) return <Navigate to={from || (user.role === "admin" ? "/studio" : "/account")} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const u = await login(form);
      toast.success(`Welcome back, ${u.first_name}`);
      navigate(from || (u.role === "admin" ? "/studio" : "/account"), { replace: true });
    } catch (err) {
      setErrors(fieldErrors(err));
      if (!err.response?.data?.errors) toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in"
      footer={
        <>
          New to Whisk &amp; Reverie?{" "}
          <Link to="/register" state={{ from }} className="link-underline font-semibold text-berry">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        <Field label="Email" type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
        <PasswordField id="login-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} error={errors.password} />
        <div className="text-right text-sm">
          <Link to="/forgot-password" className="link-underline text-berry">
            Forgot your password?
          </Link>
        </div>
        <button className="btn btn-primary w-full" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </AuthShell>
  );
}

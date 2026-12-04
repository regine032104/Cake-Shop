import { useState } from "react";
import toast from "react-hot-toast";
import api, { errorMessage, fieldErrors } from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import { Field } from "../../components/ui";
import { PasswordField, StrengthMeter } from "../../components/ui/Password";
import { Panel, StudioHeader } from "./kit";

export default function AdminAccount() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ first_name: user?.first_name || "", last_name: user?.last_name || "", email: user?.email || "", phone_number: user?.phone_number || "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [pw, setPw] = useState({ current_password: "", password: "", password_confirmation: "" });
  const [pwErrors, setPwErrors] = useState({});
  const [pwBusy, setPwBusy] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const r = await api.put("/me", { ...form, phone_number: form.phone_number || null });
      setUser(r.data.user);
      toast.success("Profile saved");
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  const savePassword = async (e) => {
    e.preventDefault();
    setPwBusy(true);
    setPwErrors({});
    try {
      await api.put("/me/password", pw);
      setPw({ current_password: "", password: "", password_confirmation: "" });
      toast.success("Password changed");
    } catch (err) {
      setPwErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    } finally {
      setPwBusy(false);
    }
  };

  return (
    <>
      <StudioHeader title="Admin account">Your sign-in details for the studio.</StudioHeader>
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Profile">
          <form onSubmit={saveProfile} className="grid gap-4 sm:grid-cols-2">
            <Field label="First name" required value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} error={errors.first_name} />
            <Field label="Last name" required value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} error={errors.last_name} />
            <Field className="sm:col-span-2" label="Email" type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
            <Field className="sm:col-span-2" label="Mobile" type="tel" value={form.phone_number} onChange={(e) => setForm({ ...form, phone_number: e.target.value })} error={errors.phone_number} />
            <button className="btn btn-primary sm:col-span-2" disabled={busy}>{busy ? "Saving…" : "Save profile"}</button>
          </form>
        </Panel>
        <Panel title="Change password">
          <form onSubmit={savePassword} className="space-y-4">
            <PasswordField id="adm-cur" label="Current password" autoComplete="current-password" value={pw.current_password} onChange={(e) => setPw({ ...pw, current_password: e.target.value })} error={pwErrors.current_password} />
            <div>
              <PasswordField id="adm-new" label="New password" autoComplete="new-password" value={pw.password} onChange={(e) => setPw({ ...pw, password: e.target.value })} error={pwErrors.password} hint="At least 8 characters with letters and numbers." />
              <StrengthMeter value={pw.password} />
            </div>
            <PasswordField id="adm-new2" label="Confirm new password" autoComplete="new-password" value={pw.password_confirmation} onChange={(e) => setPw({ ...pw, password_confirmation: e.target.value })} error={pwErrors.password_confirmation} />
            <button className="btn btn-primary w-full" disabled={pwBusy}>{pwBusy ? "Updating…" : "Update password"}</button>
          </form>
        </Panel>
      </div>
    </>
  );
}

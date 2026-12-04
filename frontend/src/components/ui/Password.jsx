import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Field } from "./index";

export function PasswordField({ label = "Password", value, onChange, error, autoComplete = "current-password", hint, id }) {
  const [show, setShow] = useState(false);
  return (
    <Field label={label} error={error} hint={hint} id={id}>
      <div className="relative">
        <input
          id={id}
          type={show ? "text" : "password"}
          className="field pr-12"
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          required
          aria-invalid={error ? "true" : undefined}
        />
        <button type="button" onClick={() => setShow(!show)} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-cocoa-soft hover:text-cocoa" aria-label={show ? "Hide password" : "Show password"}>
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </Field>
  );
}

function passwordStrength(pw) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[a-z]/i.test(pw) && /\d/.test(pw)) s++;
  if (/[^a-z0-9]/i.test(pw)) s++;
  return s;
}

export function StrengthMeter({ value }) {
  const s = passwordStrength(value);
  const labels = ["Too short", "Weak", "Okay", "Strong", "Very strong"];
  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`h-1 flex-1 rounded-full ${i < s ? (s < 2 ? "bg-danger" : s < 3 ? "bg-gold" : "bg-success") : "bg-linen"}`} />
        ))}
      </div>
      <p className="mt-1 text-xs text-cocoa-soft">{value ? labels[s] : "At least 8 characters with letters and numbers."}</p>
    </div>
  );
}

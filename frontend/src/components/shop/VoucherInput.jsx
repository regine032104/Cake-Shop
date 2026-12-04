import { useState } from "react";
import { Tag, X } from "lucide-react";

export default function VoucherInput({ value, onApply, error }) {
  const [code, setCode] = useState(value || "");
  const apply = () => onApply(code.trim().toUpperCase());
  if (value && !error) {
    return (
      <div className="flex items-center justify-between rounded-xs bg-[#e5ecdf] px-3 py-2 text-sm text-success">
        <span className="flex items-center gap-2">
          <Tag size={14} /> <strong>{value}</strong> applied
        </span>
        <button type="button" onClick={() => onApply("")} aria-label="Remove voucher" className="grid h-8 w-8 place-items-center">
          <X size={15} />
        </button>
      </div>
    );
  }
  return (
    // A div, not a form: this sits inside the checkout form, and forms cannot nest.
    <div>
      <label htmlFor="voucher" className="field-label">
        Voucher code
      </label>
      <div className="flex gap-2">
        <input id="voucher" className="field uppercase" value={code} onChange={(e) => setCode(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (code.trim()) apply();
            }
          }} placeholder="WELCOME10" aria-invalid={error ? "true" : undefined} />
        <button type="button" className="btn btn-dark" disabled={!code.trim()} onClick={apply}>
          Apply
        </button>
      </div>
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

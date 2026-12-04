import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import api, { errorMessage, fieldErrors } from "../../lib/api";
import { useFetch } from "../../hooks/useFetch";
import { ConfirmDialog, ErrorState, Field, Modal } from "../../components/ui";
import { Panel, StudioHeader, Table, Toggle } from "./kit";

/**
 * Generic list + create/edit modal + confirmed delete, driven by a field schema.
 * fields: [{ name, label, type: text|number|textarea|select|checkbox|date, options, required, span, hint }]
 */
export default function CrudPage({ title, intro, endpoint, columns, fields, blank, itemName = "item", toolbar, filter = () => true, describe = (i) => i.name, prepare = (f) => f }) {
  const { data, loading, error, reload } = useFetch(endpoint, { initial: [] });
  const [editing, setEditing] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [remove, setRemove] = useState(null);
  const rows = (Array.isArray(data) ? data : data?.data || []).filter(filter);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const payload = prepare(editing);
      if (editing.id) await api.put(`${endpoint}/${editing.id}`, payload);
      else await api.post(endpoint, payload);
      toast.success(`${itemName[0].toUpperCase() + itemName.slice(1)} saved`);
      setEditing(null);
      reload();
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  const destroy = async () => {
    setBusy(true);
    try {
      await api.delete(`${endpoint}/${remove.id}`);
      toast.success(`${itemName[0].toUpperCase() + itemName.slice(1)} deleted`);
      setRemove(null);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  const set = (name, value) => setEditing((x) => ({ ...x, [name]: value }));

  return (
    <>
      <StudioHeader
        title={title}
        actions={
          <button className="btn btn-primary btn-sm" onClick={() => setEditing({ ...blank })}>
            <Plus size={15} /> New {itemName}
          </button>
        }
      >
        {intro}
      </StudioHeader>
      <Panel pad={false}>
        {toolbar && <div className="flex flex-wrap gap-2 border-b hairline p-4">{toolbar}</div>}
        {error ? (
          <div className="p-6">
            <ErrorState message={error} onRetry={reload} />
          </div>
        ) : (
          <Table head={[...columns.map((c) => ({ label: c.label, right: c.right })), { label: "", right: true }]} loading={loading} empty={!loading && !rows.length ? `No ${itemName}s yet.` : null}>
            {rows.map((row) => (
              <tr key={row.id} className="hover:bg-paper/60">
                {columns.map((c) => (
                  <td key={c.label} className={`px-4 py-3 ${c.right ? "text-right tabular-nums" : ""}`}>
                    {c.render ? c.render(row) : row[c.key]}
                  </td>
                ))}
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <button className="inline-grid h-9 w-9 place-items-center rounded-xs hover:bg-paper" onClick={() => setEditing({ ...blank, ...row })} aria-label={`Edit ${describe(row)}`}>
                    <Pencil size={15} />
                  </button>
                  <button className="inline-grid h-9 w-9 place-items-center rounded-xs text-danger hover:bg-rose-soft" onClick={() => setRemove(row)} aria-label={`Delete ${describe(row)}`}>
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Panel>

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.id ? `Edit ${itemName}` : `New ${itemName}`}>
        {editing && (
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            {fields.map((f) => {
              const cls = f.span === 2 ? "sm:col-span-2" : "";
              const value = editing[f.name] ?? "";
              if (f.type === "checkbox")
                return (
                  <div key={f.name} className={cls}>
                    <Toggle checked={Boolean(editing[f.name])} onChange={(v) => set(f.name, v)} label={f.label} />
                  </div>
                );
              if (f.type === "select")
                return (
                  <Field key={f.name} className={cls} label={f.label} id={`f-${f.name}`} error={errors[f.name]} hint={f.hint}>
                    <select id={`f-${f.name}`} className="field" value={value} onChange={(e) => set(f.name, e.target.value)}>
                      {f.options.map(([v, l]) => (
                        <option key={v} value={v}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </Field>
                );
              return (
                <Field
                  key={f.name}
                  className={cls}
                  label={f.label}
                  as={f.type === "textarea" ? "textarea" : "input"}
                  type={f.type === "textarea" ? undefined : f.type || "text"}
                  rows={f.type === "textarea" ? 3 : undefined}
                  required={f.required}
                  step={f.type === "number" ? "any" : undefined}
                  min={f.type === "number" ? 0 : undefined}
                  value={value === null ? "" : String(value).slice(0, f.type === "date" ? 10 : undefined)}
                  onChange={(e) => set(f.name, e.target.value)}
                  error={errors[f.name]}
                  hint={f.hint}
                />
              );
            })}
            <button className="btn btn-primary sm:col-span-2" disabled={busy}>
              {busy ? "Saving…" : `Save ${itemName}`}
            </button>
          </form>
        )}
      </Modal>
      <ConfirmDialog open={Boolean(remove)} title={`Delete this ${itemName}?`} message={`“${remove ? describe(remove) : ""}” will be permanently deleted. This can't be undone.`} busy={busy} onConfirm={destroy} onCancel={() => setRemove(null)} />
    </>
  );
}

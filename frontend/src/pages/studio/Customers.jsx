import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api, { errorMessage } from "../../lib/api";
import { useFetch } from "../../hooks/useFetch";
import { formatDate, formatPeso, STATUS_LABELS } from "../../lib/format";
import { ConfirmDialog, ErrorState, Modal, StatusPill } from "../../components/ui";
import { Pager, Panel, SearchBox, StudioHeader, Table } from "./kit";

function CustomerModal({ id, onClose, onChanged }) {
  const { data, loading, setData } = useFetch(id ? `/admin/customers/${id}` : null);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const user = data?.user;
  const toggle = async () => {
    setBusy(true);
    try {
      const r = await api.put(`/admin/customers/${id}`, { is_active: !user.is_active });
      setData({ ...data, user: r.data.user });
      toast.success(r.data.user.is_active ? "Account re-activated" : "Account deactivated");
      onChanged();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
      setConfirm(false);
    }
  };
  return (
    <Modal open={Boolean(id)} onClose={onClose} title={user ? `${user.first_name} ${user.last_name}` : "Customer"} size="lg">
      {loading || !user ? (
        <div className="skeleton h-40 rounded-xs" />
      ) : (
        <>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-cocoa-soft">Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt className="text-cocoa-soft">Mobile</dt>
              <dd>{user.phone_number || "—"}</dd>
            </div>
            <div>
              <dt className="text-cocoa-soft">Address</dt>
              <dd>{[user.address, user.city].filter(Boolean).join(", ") || "—"}</dd>
            </div>
            <div>
              <dt className="text-cocoa-soft">Joined · last sign-in</dt>
              <dd>
                {formatDate(user.created_at)} · {user.last_login_at ? formatDate(user.last_login_at) : "never"}
              </dd>
            </div>
          </dl>
          <h3 className="mt-6 mb-2 font-display text-lg">Orders</h3>
          {data.orders.length ? (
            <ul className="divide-y hairline border-y hairline text-sm">
              {data.orders.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 py-2">
                  <Link to={`/studio/orders/${o.id}`} className="text-berry hover:underline" onClick={onClose}>
                    {o.order_number}
                  </Link>
                  <span className="text-cocoa-soft">{formatDate(o.scheduled_date, { month: "short", day: "numeric", year: "numeric" })}</span>
                  <StatusPill status={o.status} map={STATUS_LABELS} />
                  <span className="tabular-nums">{formatPeso(o.total)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-cocoa-soft">No orders yet.</p>
          )}
          <div className="mt-6 flex justify-end">
            <button className={`btn btn-sm ${user.is_active ? "border border-danger text-danger hover:bg-danger hover:text-white" : "btn-primary"}`} onClick={() => setConfirm(true)}>
              {user.is_active ? "Deactivate account" : "Re-activate account"}
            </button>
          </div>
          <ConfirmDialog
            open={confirm}
            title={user.is_active ? "Deactivate this account?" : "Re-activate this account?"}
            message={user.is_active ? "They'll be signed out everywhere and won't be able to sign in. Their order history is kept." : "They'll be able to sign in again."}
            confirmLabel={user.is_active ? "Deactivate" : "Re-activate"}
            tone={user.is_active ? "danger" : "primary"}
            busy={busy}
            onConfirm={toggle}
            onCancel={() => setConfirm(false)}
          />
        </>
      )}
    </Modal>
  );
}

export default function Customers() {
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(null);
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(q);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [q]);
  const { data, loading, error, reload } = useFetch("/admin/customers", { params: { q: query || undefined, page } });

  return (
    <>
      <StudioHeader title="Customers">Registered customers, their orders and lifetime value. Guest checkouts appear under Orders.</StudioHeader>
      <Panel pad={false}>
        <div className="border-b hairline p-4">
          <SearchBox value={q} onChange={setQ} placeholder="Name or email" />
        </div>
        {error ? (
          <div className="p-6">
            <ErrorState message={error} onRetry={reload} />
          </div>
        ) : (
          <>
            <Table head={["Customer", "Contact", "Joined", { label: "Orders", right: true }, { label: "Lifetime value", right: true }, "Status"]} loading={loading} empty={data && !data.data.length ? "No customers found." : null}>
              {(data?.data || []).map((u) => (
                <tr key={u.id} className="cursor-pointer hover:bg-paper/60" onClick={() => setOpen(u.id)}>
                  <td className="px-4 py-3">
                    <button className="font-medium text-berry hover:underline" onClick={() => setOpen(u.id)}>
                      {u.first_name} {u.last_name}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    {u.email}
                    <p className="text-xs text-cocoa-soft">{u.phone_number}</p>
                  </td>
                  <td className="px-4 py-3 text-cocoa-soft">{formatDate(u.created_at, { month: "short", day: "numeric", year: "numeric" })}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{u.orders_count}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{formatPeso(u.lifetime_value || 0)}</td>
                  <td className="px-4 py-3">
                    <StatusPill status={u.is_active ? "approved" : "rejected"} map={{ approved: "Active", rejected: "Deactivated" }} />
                  </td>
                </tr>
              ))}
            </Table>
            <Pager data={data} onPage={setPage} />
          </>
        )}
      </Panel>
      <CustomerModal id={open} onClose={() => setOpen(null)} onChanged={reload} />
    </>
  );
}

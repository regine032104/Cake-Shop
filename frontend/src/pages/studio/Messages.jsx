import { useState } from "react";
import { Archive, Mail, MailOpen } from "lucide-react";
import toast from "react-hot-toast";
import api, { errorMessage } from "../../lib/api";
import { useFetch } from "../../hooks/useFetch";
import { formatDateTime } from "../../lib/format";
import { ErrorState, StatusPill } from "../../components/ui";
import { Pager, Panel, StudioHeader } from "./kit";

export default function Messages() {
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(null);
  const { data, loading, error, reload } = useFetch("/admin/messages", { params: { page } });

  const mark = async (m, status) => {
    try {
      await api.put(`/admin/messages/${m.id}`, { status });
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <>
      <StudioHeader title="Messages">Enquiries from the contact form. Reply from your email client.</StudioHeader>
      <Panel pad={false}>
        {error ? (
          <div className="py-6"><ErrorState message={error} onRetry={reload} /></div>
        ) : (
          <>
            {!loading && !data?.data?.length && <p className="py-12 text-center font-display text-lg text-cocoa-soft italic">No messages yet.</p>}
            <ul className={`divide-y hairline ${data?.data?.length ? "border-y hairline" : ""} ${loading ? "opacity-50" : ""}`}>
              {(data?.data || []).map((m) => (
                <li key={m.id} className={m.status === "new" ? "relative before:absolute before:inset-y-4 before:-left-4 before:w-0.5 before:bg-berry" : ""}>
                  <button
                    className="flex w-full items-start gap-4 py-5 text-left"
                    onClick={() => {
                      setOpen(open === m.id ? null : m.id);
                      if (m.status === "new") mark(m, "read");
                    }}
                    aria-expanded={open === m.id}
                  >
                    {m.status === "new" ? <Mail size={18} className="mt-0.5 shrink-0 text-berry" /> : <MailOpen size={18} className="mt-0.5 shrink-0 text-cocoa-soft" />}
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className={m.status === "new" ? "font-semibold" : ""}>{m.name}</span>
                        <span className="text-xs text-cocoa-soft">{m.email}</span>
                        <StatusPill status={m.status === "new" ? "pending" : m.status === "archived" ? "cancelled" : "approved"} map={{ pending: "New", approved: "Read", cancelled: "Archived" }} />
                      </span>
                      <span className="mt-0.5 block truncate text-sm">{m.subject || m.message}</span>
                    </span>
                    <span className="shrink-0 text-xs text-cocoa-soft">{formatDateTime(m.created_at)}</span>
                  </button>
                  {open === m.id && (
                    <div className="pb-5 pl-[2.375rem]">
                      <p className="text-sm whitespace-pre-line">{m.message}</p>
                      <div className="mt-4 flex gap-2">
                        <a className="btn btn-primary btn-sm" href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || "Your message to Whisk & Reverie"}`)}`}>
                          Reply by email
                        </a>
                        {m.status !== "archived" && (
                          <button className="btn btn-outline btn-sm" onClick={() => mark(m, "archived")}>
                            <Archive size={15} /> Archive
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
            <Pager data={data} onPage={setPage} />
          </>
        )}
      </Panel>
    </>
  );
}

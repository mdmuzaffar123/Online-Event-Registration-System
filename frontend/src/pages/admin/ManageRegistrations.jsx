import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Search, Download, Check, X, LogIn, ClipboardList } from "lucide-react";
import { PageHeader } from "../../components/ui/StatCard.jsx";
import { Spinner, Badge, EmptyState, ErrorState } from "../../components/ui/Misc.jsx";
import { Select } from "../../components/ui/Input.jsx";
import Button from "../../components/ui/Button.jsx";
import { registrationService } from "../../services/index.js";
import { formatDateTime } from "../../utils/format.js";
import { REGISTRATION_STATUS } from "../../utils/constants.js";

const statusTone = {
  confirmed: "green", approved: "green", pending: "orange",
  waitlisted: "orange", cancelled: "red", rejected: "red",
};

function exportCSV(rows) {
  const header = ["Registration ID", "Name", "Email", "Event", "Status", "Checked In", "Registered At"];
  const body = rows.map((r) => [
    r.registrationId || r._id,
    r.user?.name || r.name || "",
    r.user?.email || r.email || "",
    r.event?.title || "",
    r.registrationStatus || "",
    r.checkedIn ? "Yes" : "No",
    r.registeredAt || r.createdAt || "",
  ]);
  const csv = [header, ...body]
    .map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `registrations-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ManageRegistrations() {
  const [regs, setRegs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await registrationService.listAll({ limit: 200 });
      setRegs(res.data || res || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    return regs.filter((r) => {
      if (status && r.registrationStatus !== status) return false;
      if (query) {
        const q = query.toLowerCase();
        const name = (r.user?.name || r.name || "").toLowerCase();
        const email = (r.user?.email || r.email || "").toLowerCase();
        const rid = (r.registrationId || r._id || "").toLowerCase();
        const ev = (r.event?.title || "").toLowerCase();
        if (!name.includes(q) && !email.includes(q) && !rid.includes(q) && !ev.includes(q)) return false;
      }
      return true;
    });
  }, [regs, status, query]);

  async function setRegStatus(r, newStatus) {
    try {
      await registrationService.updateStatus(r._id || r.id, newStatus);
      toast.success(`Registration ${newStatus}.`);
      await load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function checkIn(r) {
    try {
      await registrationService.checkIn(r._id || r.id);
      toast.success("Checked in.");
      await load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div>
      <PageHeader
        title="Registrations"
        subtitle="View and manage all event registrations."
        action={<Button variant="outline" onClick={() => exportCSV(filtered)} disabled={!filtered.length}><Download className="h-4 w-4" /> Export CSV</Button>}
      />

      <div className="mb-5 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email, ID, or event..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <div className="w-44">
          <Select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {Object.values(REGISTRATION_STATUS).map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
        </div>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <Spinner />
      ) : filtered.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No registrations found" message="Try adjusting the filters." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-left text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-5 py-3">Participant</th>
                  <th className="px-5 py-3">Event</th>
                  <th className="px-5 py-3">Reg. ID</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Check-in</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((r) => {
                  const id = r._id || r.id;
                  return (
                    <tr key={id}>
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-800 dark:text-white">{r.user?.name || r.name || "—"}</p>
                        <p className="text-xs text-slate-400">{r.user?.email || r.email}</p>
                      </td>
                      <td className="px-5 py-4 text-slate-500">{r.event?.title || "—"}</td>
                      <td className="px-5 py-4 font-mono text-xs text-slate-500">{r.registrationId || id?.slice(-8)}</td>
                      <td className="px-5 py-4"><Badge tone={statusTone[r.registrationStatus] || "gray"}>{r.registrationStatus}</Badge></td>
                      <td className="px-5 py-4">
                        {r.checkedIn ? <Badge tone="green">Checked in</Badge> : <span className="text-xs text-slate-400">—</span>}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1">
                          {r.registrationStatus === "pending" && (
                            <>
                              <button onClick={() => setRegStatus(r, "approved")} title="Approve" className="rounded-md p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20"><Check className="h-4 w-4" /></button>
                              <button onClick={() => setRegStatus(r, "rejected")} title="Reject" className="rounded-md p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"><X className="h-4 w-4" /></button>
                            </>
                          )}
                          {!r.checkedIn && ["confirmed", "approved"].includes(r.registrationStatus) && (
                            <button onClick={() => checkIn(r)} title="Check in" className="rounded-md p-2 text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/20"><LogIn className="h-4 w-4" /></button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

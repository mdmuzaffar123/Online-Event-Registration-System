import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { CalendarX, Ticket, Ban } from "lucide-react";
import { PageHeader } from "../../components/ui/StatCard.jsx";
import { Spinner, Badge, EmptyState, ErrorState } from "../../components/ui/Misc.jsx";
import Button from "../../components/ui/Button.jsx";
import Modal from "../../components/ui/Modal.jsx";
import { registrationService } from "../../services/index.js";
import { formatDateTime } from "../../utils/format.js";

const statusTone = {
  confirmed: "green", approved: "green", pending: "orange",
  waitlisted: "orange", cancelled: "red", rejected: "red",
};

export default function MyRegistrations() {
  const [regs, setRegs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelTarget, setCancelTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await registrationService.myRegistrations();
      setRegs(res.data || res || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function confirmCancel() {
    setBusy(true);
    try {
      await registrationService.cancel(cancelTarget._id || cancelTarget.id);
      toast.success("Registration cancelled.");
      setCancelTarget(null);
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader title="My Registrations" subtitle="All the events you've registered for." />

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <Spinner />
      ) : regs.length === 0 ? (
        <EmptyState
          icon={CalendarX}
          title="No registrations yet"
          message="Browse events and register to see them here."
          action={<Button to="/events">Browse Events</Button>}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-left text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-5 py-3">Event</th>
                  <th className="px-5 py-3">Reg. ID</th>
                  <th className="px-5 py-3">Event Date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {regs.map((r) => {
                  const id = r._id || r.id;
                  const canCancel = !["cancelled", "rejected"].includes(r.registrationStatus);
                  return (
                    <tr key={id}>
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-800 dark:text-white">{r.event?.title || "Event"}</p>
                        <p className="text-xs text-slate-400">{r.event?.location || r.event?.eventType}</p>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs text-slate-500">{r.registrationId || id?.slice(-8)}</td>
                      <td className="px-5 py-4 text-slate-500">{formatDateTime(r.event?.startDate)}</td>
                      <td className="px-5 py-4"><Badge tone={statusTone[r.registrationStatus] || "gray"}>{r.registrationStatus}</Badge></td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Button as={Link} to="/dashboard/tickets" variant="outline" size="sm"><Ticket className="h-4 w-4" /> Ticket</Button>
                          {canCancel && (
                            <Button variant="ghost" size="sm" onClick={() => setCancelTarget(r)} className="!text-red-600">
                              <Ban className="h-4 w-4" /> Cancel
                            </Button>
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

      <Modal
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        title="Cancel registration?"
        footer={
          <>
            <Button variant="outline" onClick={() => setCancelTarget(null)}>Keep it</Button>
            <Button variant="danger" onClick={confirmCancel} loading={busy}>Yes, cancel</Button>
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Are you sure you want to cancel your registration for{" "}
          <strong>{cancelTarget?.event?.title}</strong>? Your seat will be released.
        </p>
      </Modal>
    </div>
  );
}

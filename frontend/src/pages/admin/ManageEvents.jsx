import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2, Eye, EyeOff, CalendarX } from "lucide-react";
import { PageHeader } from "../../components/ui/StatCard.jsx";
import { Spinner, Badge, EmptyState, ErrorState } from "../../components/ui/Misc.jsx";
import Button from "../../components/ui/Button.jsx";
import Modal from "../../components/ui/Modal.jsx";
import { eventService } from "../../services/index.js";
import { formatDateTime, seatsLeft } from "../../utils/format.js";

const statusTone = { published: "green", draft: "gray", cancelled: "red", completed: "brand" };

export default function ManageEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [delTarget, setDelTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await eventService.list({ limit: 100, admin: true });
      setEvents(res.data || res || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function togglePublish(ev) {
    try {
      await eventService.togglePublish(ev._id || ev.id);
      toast.success(ev.status === "published" ? "Event unpublished." : "Event published.");
      await load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function confirmDelete() {
    setBusy(true);
    try {
      await eventService.remove(delTarget._id || delTarget.id);
      toast.success("Event deleted.");
      setDelTarget(null);
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Manage Events"
        subtitle="Create, edit, publish, and remove events."
        action={<Button to="/admin/events/new"><Plus className="h-4 w-4" /> Add Event</Button>}
      />

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <Spinner />
      ) : events.length === 0 ? (
        <EmptyState icon={CalendarX} title="No events yet" message="Create your first event to get started."
          action={<Button to="/admin/events/new"><Plus className="h-4 w-4" /> Add Event</Button>} />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-left text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-5 py-3">Event</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Seats</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {events.map((ev) => {
                  const id = ev._id || ev.id;
                  const left = seatsLeft(ev);
                  return (
                    <tr key={id}>
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-800 dark:text-white">{ev.title}</p>
                        <p className="text-xs text-slate-400">{ev.category} · {ev.eventType}</p>
                      </td>
                      <td className="px-5 py-4 text-slate-500">{formatDateTime(ev.startDate)}</td>
                      <td className="px-5 py-4 text-slate-500">
                        {ev.registeredCount || 0}/{ev.capacity ?? "∞"}
                        {left === 0 && <span className="ml-1 text-xs text-red-500">(full)</span>}
                      </td>
                      <td className="px-5 py-4"><Badge tone={statusTone[ev.status] || "gray"}>{ev.status}</Badge></td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => togglePublish(ev)} title={ev.status === "published" ? "Unpublish" : "Publish"}
                            className="rounded-md p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
                            {ev.status === "published" ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                          <Link to={`/admin/events/${id}/edit`} title="Edit"
                            className="rounded-md p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <button onClick={() => setDelTarget(ev)} title="Delete"
                            className="rounded-md p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">
                            <Trash2 className="h-4 w-4" />
                          </button>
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
        open={!!delTarget}
        onClose={() => setDelTarget(null)}
        title="Delete event?"
        footer={
          <>
            <Button variant="outline" onClick={() => setDelTarget(null)}>Cancel</Button>
            <Button variant="danger" onClick={confirmDelete} loading={busy}>Delete</Button>
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Delete <strong>{delTarget?.title}</strong>? This also removes its registrations and cannot be undone.
        </p>
      </Modal>
    </div>
  );
}

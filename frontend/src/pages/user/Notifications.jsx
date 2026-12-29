import { useEffect, useState } from "react";
import { Bell, CheckCheck, Info, CalendarClock, XCircle, CheckCircle2 } from "lucide-react";
import { PageHeader } from "../../components/ui/StatCard.jsx";
import { Spinner, EmptyState, ErrorState } from "../../components/ui/Misc.jsx";
import api from "../../services/api.js";
import { classNames } from "../../utils/format.js";
import { formatDateTime } from "../../utils/format.js";

const typeIcon = {
  confirmation: CheckCircle2,
  reminder: CalendarClock,
  cancellation: XCircle,
  update: Info,
};

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/notifications");
      setItems(data.data || data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function markAllRead() {
    try {
      await api.patch("/notifications/read-all");
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      /* no-op */
    }
  }

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle="Stay updated on your events."
        action={
          items.some((n) => !n.isRead) && (
            <button onClick={markAllRead} className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline">
              <CheckCheck className="h-4 w-4" /> Mark all read
            </button>
          )
        }
      />

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications" message="You're all caught up!" />
      ) : (
        <ul className="space-y-3">
          {items.map((n) => {
            const Icon = typeIcon[n.type] || Bell;
            return (
              <li
                key={n._id || n.id}
                className={classNames(
                  "flex items-start gap-4 rounded-xl border bg-white dark:bg-slate-900 p-4",
                  n.isRead ? "border-slate-200 dark:border-slate-800" : "border-brand-300 dark:border-brand-800 bg-brand-50/40 dark:bg-brand-900/10"
                )}
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="flex-1">
                  <p className="font-medium text-slate-800 dark:text-white">{n.title}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{n.message}</p>
                  <p className="mt-1 text-xs text-slate-400">{formatDateTime(n.createdAt)}</p>
                </div>
                {!n.isRead && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand-600" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

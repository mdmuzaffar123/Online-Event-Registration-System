import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarClock, CheckCircle2, XCircle, ListChecks, ArrowRight } from "lucide-react";
import StatCard, { PageHeader } from "../../components/ui/StatCard.jsx";
import { Spinner, Badge } from "../../components/ui/Misc.jsx";
import { dashboardService, registrationService } from "../../services/index.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { formatDateTime } from "../../utils/format.js";

const statusTone = {
  confirmed: "green", approved: "green", pending: "orange",
  waitlisted: "orange", cancelled: "red", rejected: "red",
};

export default function UserDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [s, r] = await Promise.allSettled([
          dashboardService.userStats(),
          registrationService.myRegistrations({ limit: 5 }),
        ]);
        if (s.status === "fulfilled") setStats(s.value);
        if (r.status === "fulfilled") setRecent(r.value.data || r.value || []);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <Spinner className="min-h-[60vh]" />;

  const s = stats || {};

  return (
    <div>
      <PageHeader
        title={`Hi, ${user?.name?.split(" ")[0] || "there"} 👋`}
        subtitle="Here's an overview of your event activity."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={ListChecks} label="Total Registrations" value={s.totalRegistrations ?? 0} tone="brand" />
        <StatCard icon={CalendarClock} label="Upcoming Events" value={s.upcomingEvents ?? 0} tone="purple" />
        <StatCard icon={CheckCircle2} label="Completed" value={s.completedEvents ?? 0} tone="green" />
        <StatCard icon={XCircle} label="Cancelled" value={s.cancelledRegistrations ?? 0} tone="red" />
      </div>

      <div className="mt-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-5 py-4">
          <h2 className="font-semibold text-slate-800 dark:text-white">Recent Registrations</h2>
          <Link to="/dashboard/registrations" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {recent.length === 0 ? (
          <div className="px-5 py-12 text-center text-sm text-slate-500">
            No registrations yet. <Link to="/events" className="font-semibold text-brand-600 hover:underline">Browse events</Link>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {recent.map((r) => (
              <li key={r._id || r.id} className="flex items-center justify-between px-5 py-4">
                <div>
                  <p className="font-medium text-slate-800 dark:text-white">{r.event?.title || "Event"}</p>
                  <p className="text-sm text-slate-400">{formatDateTime(r.event?.startDate || r.registeredAt)}</p>
                </div>
                <Badge tone={statusTone[r.registrationStatus] || "gray"}>{r.registrationStatus || "—"}</Badge>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

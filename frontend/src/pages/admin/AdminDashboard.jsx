import { useEffect, useState } from "react";
import {
  Users, CalendarDays, ListChecks, CalendarClock, CheckCircle2, XCircle,
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";
import StatCard, { PageHeader } from "../../components/ui/StatCard.jsx";
import { Card, Spinner } from "../../components/ui/Misc.jsx";
import { dashboardService } from "../../services/index.js";

const PIE_COLORS = ["#4f46e5", "#a855f7", "#ec4899", "#f59e0b", "#10b981", "#06b6d4", "#6366f1"];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [s, a] = await Promise.allSettled([
        dashboardService.adminStats(),
        dashboardService.registrationAnalytics(),
      ]);
      if (s.status === "fulfilled") setStats(s.value);
      if (a.status === "fulfilled") setAnalytics(a.value);
      setLoading(false);
    })();
  }, []);

  if (loading) return <Spinner className="min-h-[60vh]" />;

  const s = stats || {};
  const growth = analytics?.registrationGrowth || [];
  const popularity = analytics?.eventPopularity || [];
  const categoryDist = analytics?.categoryDistribution || [];

  return (
    <div>
      <PageHeader title="Admin Dashboard" subtitle="Overview of platform activity and analytics." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard icon={Users} label="Total Users" value={s.totalUsers ?? 0} tone="brand" />
        <StatCard icon={CalendarDays} label="Total Events" value={s.totalEvents ?? 0} tone="purple" />
        <StatCard icon={ListChecks} label="Registrations" value={s.totalRegistrations ?? 0} tone="green" />
        <StatCard icon={CalendarClock} label="Upcoming" value={s.upcomingEvents ?? 0} tone="orange" />
        <StatCard icon={CheckCircle2} label="Completed" value={s.completedEvents ?? 0} tone="green" />
        <StatCard icon={XCircle} label="Cancelled" value={s.cancelledEvents ?? 0} tone="red" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-slate-800 dark:text-white">Registration Growth</h2>
          {growth.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={growth}>
                <defs>
                  <linearGradient id="gBrand" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip />
                <Area type="monotone" dataKey="count" stroke="#4f46e5" fill="url(#gBrand)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-slate-800 dark:text-white">Category Distribution</h2>
          {categoryDist.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={categoryDist} dataKey="count" nameKey="category" cx="50%" cy="50%" outerRadius={90} label>
                  {categoryDist.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card className="p-5 lg:col-span-2">
          <h2 className="mb-4 font-semibold text-slate-800 dark:text-white">Event Popularity</h2>
          {popularity.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={popularity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="title" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="registrations" fill="#a855f7" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="flex h-[260px] items-center justify-center rounded-lg border border-dashed border-slate-200 dark:border-slate-700 text-sm text-slate-400">
      No data to display yet.
    </div>
  );
}

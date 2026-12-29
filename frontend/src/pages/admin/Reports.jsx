import { useEffect, useState } from "react";
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, CartesianGrid, Legend,
} from "recharts";
import { PageHeader } from "../../components/ui/StatCard.jsx";
import { Card, Spinner, ErrorState } from "../../components/ui/Misc.jsx";
import { dashboardService } from "../../services/index.js";

const COLORS = ["#4f46e5", "#a855f7", "#ec4899", "#f59e0b", "#10b981", "#06b6d4", "#6366f1"];

function EmptyChart() {
  return (
    <div className="flex h-[280px] items-center justify-center rounded-lg border border-dashed border-slate-200 dark:border-slate-700 text-sm text-slate-400">
      No data to display yet.
    </div>
  );
}

export default function Reports() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      setData(await dashboardService.registrationAnalytics());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  if (loading) return <Spinner className="min-h-[60vh]" />;

  const growth = data?.registrationGrowth || [];
  const popularity = data?.eventPopularity || [];
  const categoryDist = data?.categoryDistribution || [];
  const statusDist = data?.statusDistribution || [];

  return (
    <div>
      <PageHeader title="Reports & Analytics" subtitle="Insights into registrations and events." />

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-5 lg:col-span-2">
            <h2 className="mb-4 font-semibold text-slate-800 dark:text-white">Registrations Over Time</h2>
            {growth.length === 0 ? <EmptyChart /> : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={growth}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#4f46e5" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 font-semibold text-slate-800 dark:text-white">Top Events</h2>
            {popularity.length === 0 ? <EmptyChart /> : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={popularity} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" tick={{ fontSize: 12 }} allowDecimals={false} />
                  <YAxis type="category" dataKey="title" width={110} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="registrations" fill="#a855f7" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 font-semibold text-slate-800 dark:text-white">By Category</h2>
            {categoryDist.length === 0 ? <EmptyChart /> : (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={categoryDist} dataKey="count" nameKey="category" cx="50%" cy="50%" outerRadius={95} label>
                    {categoryDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </Card>

          {statusDist.length > 0 && (
            <Card className="p-5 lg:col-span-2">
              <h2 className="mb-4 font-semibold text-slate-800 dark:text-white">Registration Status Breakdown</h2>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={statusDist}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="status" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

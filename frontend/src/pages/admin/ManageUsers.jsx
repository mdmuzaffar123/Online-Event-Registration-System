import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Search, ShieldCheck, Shield, Ban, CheckCircle2, Users as UsersIcon } from "lucide-react";
import { PageHeader } from "../../components/ui/StatCard.jsx";
import { Spinner, Badge, EmptyState, ErrorState } from "../../components/ui/Misc.jsx";
import Button from "../../components/ui/Button.jsx";
import { userService } from "../../services/index.js";
import { formatDate } from "../../utils/format.js";

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await userService.list({ limit: 200 });
      setUsers(res.data || res || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    if (!query) return users;
    const q = query.toLowerCase();
    return users.filter((u) =>
      (u.name || "").toLowerCase().includes(q) ||
      (u.email || "").toLowerCase().includes(q) ||
      (u.college || "").toLowerCase().includes(q)
    );
  }, [users, query]);

  async function toggleRole(u) {
    const next = u.role === "admin" ? "user" : "admin";
    try {
      await userService.setRole(u._id || u.id, next);
      toast.success(`Role changed to ${next}.`);
      await load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function toggleBlock(u) {
    try {
      await userService.setStatus(u._id || u.id, !u.isBlocked);
      toast.success(u.isBlocked ? "User unblocked." : "User blocked.");
      await load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div>
      <PageHeader title="Manage Users" subtitle="View users, change roles, and block accounts." />

      <div className="mb-5 relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, email, or college..."
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <Spinner />
      ) : filtered.length === 0 ? (
        <EmptyState icon={UsersIcon} title="No users found" message="Try a different search." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-left text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">College</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Joined</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((u) => {
                  const id = u._id || u.id;
                  return (
                    <tr key={id}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300 text-sm font-semibold">
                            {(u.name || "U").charAt(0).toUpperCase()}
                          </span>
                          <div>
                            <p className="font-medium text-slate-800 dark:text-white">{u.name}</p>
                            <p className="text-xs text-slate-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-500">{u.college || "—"}</td>
                      <td className="px-5 py-4"><Badge tone={u.role === "admin" ? "purple" : "gray"}>{u.role || "user"}</Badge></td>
                      <td className="px-5 py-4">{u.isBlocked ? <Badge tone="red">Blocked</Badge> : <Badge tone="green">Active</Badge>}</td>
                      <td className="px-5 py-4 text-slate-500">{formatDate(u.createdAt)}</td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => toggleRole(u)} title="Toggle role" className="rounded-md p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
                            {u.role === "admin" ? <Shield className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                          </button>
                          <button onClick={() => toggleBlock(u)} title={u.isBlocked ? "Unblock" : "Block"}
                            className={`rounded-md p-2 ${u.isBlocked ? "text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20" : "text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"}`}>
                            {u.isBlocked ? <CheckCircle2 className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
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
    </div>
  );
}

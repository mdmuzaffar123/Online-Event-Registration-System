import { useEffect, useState } from "react";
import { QrCode, Ticket as TicketIcon, Download, Calendar, MapPin } from "lucide-react";
import { PageHeader } from "../../components/ui/StatCard.jsx";
import { Spinner, Badge, EmptyState, ErrorState } from "../../components/ui/Misc.jsx";
import Button from "../../components/ui/Button.jsx";
import { registrationService } from "../../services/index.js";
import { formatDateTime } from "../../utils/format.js";

export default function MyTickets() {
  const [regs, setRegs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await registrationService.myRegistrations();
      const all = res.data || res || [];
      // Only confirmed/approved registrations have valid tickets.
      setRegs(all.filter((r) => ["confirmed", "approved"].includes(r.registrationStatus)));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  return (
    <div>
      <PageHeader title="My Tickets" subtitle="Your QR-coded tickets for confirmed events." />

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <Spinner />
      ) : regs.length === 0 ? (
        <EmptyState icon={TicketIcon} title="No tickets yet" message="Tickets appear here once your registration is confirmed." />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {regs.map((r) => {
            const id = r._id || r.id;
            return (
              <div key={id} className="flex overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                <div className="flex-1 p-5">
                  <div className="flex items-center justify-between">
                    <Badge tone="brand">{r.event?.category || "Event"}</Badge>
                    <Badge tone="green">{r.registrationStatus}</Badge>
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-slate-800 dark:text-white">{r.event?.title || "Event"}</h3>
                  <div className="mt-3 space-y-1.5 text-sm text-slate-500 dark:text-slate-400">
                    <p className="flex items-center gap-2"><Calendar className="h-4 w-4" /> {formatDateTime(r.event?.startDate)}</p>
                    <p className="flex items-center gap-2"><MapPin className="h-4 w-4" /> {r.event?.location || r.event?.eventType || "—"}</p>
                  </div>
                  <div className="mt-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 p-3 text-xs">
                    <p className="text-slate-400">Ticket No.</p>
                    <p className="font-mono font-semibold text-slate-700 dark:text-slate-200">{r.ticketCode || r.registrationId || id}</p>
                  </div>
                  <Button
                    size="sm"
                    className="mt-4"
                    onClick={() => window.print()}
                  >
                    <Download className="h-4 w-4" /> Download PDF
                  </Button>
                </div>

                {/* Perforated stub with QR */}
                <div className="relative flex w-36 flex-col items-center justify-center border-l-2 border-dashed border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-4">
                  {r.qrCode ? (
                    <img src={r.qrCode} alt="QR ticket" className="h-24 w-24" />
                  ) : (
                    <div className="grid h-24 w-24 place-items-center rounded-lg bg-white dark:bg-slate-900 text-slate-300">
                      <QrCode className="h-14 w-14" />
                    </div>
                  )}
                  <p className="mt-2 text-center text-[10px] text-slate-400">Scan at entry</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Mail, MailOpen, Inbox } from "lucide-react";
import { PageHeader } from "../../components/ui/StatCard.jsx";
import { Card, Spinner, Badge, EmptyState, ErrorState } from "../../components/ui/Misc.jsx";
import Button from "../../components/ui/Button.jsx";
import { contactService } from "../../services/index.js";
import { formatDateTime } from "../../utils/format.js";

export default function ContactMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await contactService.list();
      setMessages(res.data || res || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function toggleStatus(m) {
    const next = m.status === "resolved" ? "pending" : "resolved";
    try {
      await contactService.setStatus(m._id || m.id, next);
      toast.success(`Marked as ${next}.`);
      await load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div>
      <PageHeader title="Contact Messages" subtitle="Messages submitted through the contact form." />

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <Spinner />
      ) : messages.length === 0 ? (
        <EmptyState icon={Inbox} title="No messages" message="Contact form submissions will appear here." />
      ) : (
        <div className="space-y-4">
          {messages.map((m) => {
            const resolved = m.status === "resolved";
            return (
              <Card key={m._id || m.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-slate-800 dark:text-white">{m.subject}</h3>
                      <Badge tone={resolved ? "green" : "orange"}>{m.status || "pending"}</Badge>
                    </div>
                    <p className="mt-0.5 text-sm text-slate-400">
                      {m.name} · {m.email} · {formatDateTime(m.createdAt)}
                    </p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => toggleStatus(m)}>
                    {resolved ? <><Mail className="h-4 w-4" /> Reopen</> : <><MailOpen className="h-4 w-4" /> Resolve</>}
                  </Button>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm text-slate-600 dark:text-slate-300">{m.message}</p>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

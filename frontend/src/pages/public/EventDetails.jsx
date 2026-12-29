import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Calendar, Clock, MapPin, Users, Tag, User, Wifi, AlertCircle, CheckCircle2, ArrowLeft, ListChecks,
} from "lucide-react";
import Button from "../../components/ui/Button.jsx";
import { Badge, Spinner, ErrorState } from "../../components/ui/Misc.jsx";
import Modal from "../../components/ui/Modal.jsx";
import { Input } from "../../components/ui/Input.jsx";
import { eventService } from "../../services/eventService.js";
import { registrationService } from "../../services/registrationService.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { formatDateTime, formatPrice, seatsLeft, isRegistrationOpen } from "../../utils/format.js";

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
      <div>
        <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
        <p className="font-medium text-slate-700 dark:text-slate-200">{value}</p>
      </div>
    </div>
  );
}

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [tickets, setTickets] = useState(1);

  async function load() {
    setLoading(true);
    setError("");
    try {
      setEvent(await eventService.get(id));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id]);

  function handleRegisterClick() {
    if (!isAuthenticated) {
      toast("Please log in to register.", { icon: "🔒" });
      navigate("/login", { state: { from: location } });
      return;
    }
    setModalOpen(true);
  }

  async function confirmRegistration() {
    setSubmitting(true);
    try {
      const reg = await registrationService.create({ eventId: event._id || event.id, ticketCount: Number(tickets) });
      setModalOpen(false);
      toast.success(
        reg.registrationStatus === "waitlisted"
          ? "Event is full — you've been added to the waitlist."
          : "Registered! Check your tickets in the dashboard."
      );
      navigate("/dashboard/registrations");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <Spinner className="min-h-[60vh]" />;
  if (error) return <div className="mx-auto max-w-3xl px-4 py-16"><ErrorState message={error} onRetry={load} /></div>;
  if (!event) return null;

  const left = seatsLeft(event);
  const open = isRegistrationOpen(event);
  const banner = event.banner || event.image;

  let blockReason = "";
  if (event.status === "cancelled") blockReason = "This event has been cancelled.";
  else if (event.registrationStart && new Date(event.registrationStart) > new Date()) blockReason = "Registration has not opened yet.";
  else if (event.registrationDeadline && new Date(event.registrationDeadline) < new Date()) blockReason = "Registration deadline has passed.";
  else if (left === 0) blockReason = "This event is sold out.";

  return (
    <div>
      {/* Banner */}
      <div className="relative h-64 w-full overflow-hidden bg-gradient-to-br from-brand-600 to-accent-600 sm:h-80">
        {banner && <img src={banner} alt={event.title} className="h-full w-full object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 mx-auto max-w-5xl px-4 pb-6 sm:px-6">
          <button onClick={() => navigate(-1)} className="mb-3 inline-flex items-center gap-1 text-sm text-white/90 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <div className="flex flex-wrap gap-2">
            <Badge tone="purple">{event.category || "Event"}</Badge>
            {event.eventType && <Badge tone="brand">{event.eventType}</Badge>}
            {event.status === "cancelled" && <Badge tone="red">Cancelled</Badge>}
          </div>
          <h1 className="mt-2 text-3xl font-bold text-white sm:text-4xl">{event.title}</h1>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          {/* Main */}
          <div className="space-y-8">
            <section>
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">About this event</h2>
              <p className="mt-2 whitespace-pre-line text-slate-600 dark:text-slate-300">
                {event.description || "No description provided."}
              </p>
            </section>

            {event.requirements && (
              <section>
                <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-800 dark:text-white">
                  <ListChecks className="h-5 w-5 text-brand-600" /> Rules & Requirements
                </h2>
                <p className="mt-2 whitespace-pre-line text-slate-600 dark:text-slate-300">{event.requirements}</p>
              </section>
            )}

            <section className="grid gap-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:grid-cols-2">
              <InfoRow icon={Calendar} label="Starts" value={formatDateTime(event.startDate)} />
              <InfoRow icon={Clock} label="Ends" value={event.endDate ? formatDateTime(event.endDate) : "—"} />
              <InfoRow
                icon={event.eventType === "Online" ? Wifi : MapPin}
                label={event.eventType === "Online" ? "Online link" : "Venue"}
                value={event.eventType === "Online" ? (event.onlineMeetingLink || "Shared after registration") : (event.location || "TBA")}
              />
              <InfoRow icon={Tag} label="Category" value={event.category || "—"} />
              <InfoRow icon={User} label="Organizer" value={event.organizer || "—"} />
              <InfoRow icon={Calendar} label="Registration deadline" value={event.registrationDeadline ? formatDateTime(event.registrationDeadline) : "—"} />
            </section>
          </div>

          {/* Sidebar / register */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
              <p className="text-3xl font-bold text-slate-800 dark:text-white">{formatPrice(event.price)}</p>

              <div className="mt-4 space-y-2 text-sm">
                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-2"><Users className="h-4 w-4" /> Capacity</span>
                  <span className="font-medium text-slate-700 dark:text-slate-200">{event.capacity ?? "—"}</span>
                </div>
                {left !== null && (
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                    <span>Seats left</span>
                    <span className={`font-semibold ${left === 0 ? "text-red-500" : "text-green-600"}`}>{left}</span>
                  </div>
                )}
              </div>

              {/* capacity bar */}
              {event.capacity ? (
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-brand-600"
                    style={{ width: `${Math.min(100, ((event.registeredCount || 0) / event.capacity) * 100)}%` }}
                  />
                </div>
              ) : null}

              {blockReason ? (
                <div className="mt-5 flex items-start gap-2 rounded-lg bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-600 dark:text-red-300">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {blockReason}
                </div>
              ) : (
                <div className="mt-5 flex items-center gap-2 rounded-lg bg-green-50 dark:bg-green-900/20 p-3 text-sm text-green-700 dark:text-green-300">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> Registration is open
                </div>
              )}

              <Button
                onClick={handleRegisterClick}
                disabled={!open}
                className="mt-5 w-full"
                size="lg"
              >
                {open ? "Register Now" : "Registration Closed"}
              </Button>
              {!isAuthenticated && open && (
                <p className="mt-2 text-center text-xs text-slate-400">You'll need to log in to register.</p>
              )}
            </div>
          </aside>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Confirm registration"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={confirmRegistration} loading={submitting}>Confirm</Button>
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          You're registering for <strong>{event.title}</strong> as{" "}
          <strong>{user?.name || user?.email}</strong>.
        </p>
        <div className="mt-4 max-w-[160px]">
          <Input
            type="number"
            min={1}
            max={left || 10}
            label="Number of tickets"
            value={tickets}
            onChange={(e) => setTickets(e.target.value)}
          />
        </div>
      </Modal>
    </div>
  );
}

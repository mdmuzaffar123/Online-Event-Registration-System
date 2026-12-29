import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, Search, CalendarCheck, Ticket, ShieldCheck, Bell,
  Code2, Trophy, Music, Presentation, Rocket, GraduationCap, Users, CalendarDays, Building2, Star,
} from "lucide-react";
import Button from "../../components/ui/Button.jsx";
import EventCard from "../../components/EventCard.jsx";
import { SkeletonCard } from "../../components/ui/Misc.jsx";
import { eventService } from "../../services/eventService.js";

const categories = [
  { name: "Hackathon", icon: Code2, tone: "from-indigo-500 to-blue-500" },
  { name: "Workshop", icon: Presentation, tone: "from-purple-500 to-fuchsia-500" },
  { name: "Cultural Event", icon: Music, tone: "from-pink-500 to-rose-500" },
  { name: "Sports Event", icon: Trophy, tone: "from-amber-500 to-orange-500" },
  { name: "Seminar", icon: GraduationCap, tone: "from-emerald-500 to-teal-500" },
  { name: "Competition", icon: Rocket, tone: "from-cyan-500 to-sky-500" },
];

const whyChoose = [
  { icon: Search, title: "Discover Easily", desc: "Browse and filter events by category, date, and type in seconds." },
  { icon: Ticket, title: "Instant Tickets", desc: "Get a QR-coded digital ticket and PDF the moment you register." },
  { icon: ShieldCheck, title: "Secure & Reliable", desc: "Protected accounts, verified registrations, and no overbooking." },
  { icon: Bell, title: "Stay Notified", desc: "Email confirmations and reminders so you never miss an event." },
];

const steps = [
  { icon: Search, title: "Discover", desc: "Browse upcoming events across categories." },
  { icon: CalendarCheck, title: "Register", desc: "Pick an event and complete a quick registration." },
  { icon: Ticket, title: "Get Ticket", desc: "Receive your QR ticket and confirmation email." },
  { icon: Trophy, title: "Participate", desc: "Show up, check in, and enjoy the event." },
];

const testimonials = [
  { name: "Aarav Sharma", role: "CS Student", text: "Registering for our college hackathon was effortless. The QR ticket made check-in instant!" },
  { name: "Priya Nair", role: "Event Organizer", text: "EventHub's admin dashboard saved us hours of manual tracking. Analytics are a game changer." },
  { name: "Rahul Verma", role: "Participant", text: "I love getting reminders before every event. Never missed a workshop since." },
];

function Stat({ icon: Icon, value, label }) {
  return (
    <div className="text-center">
      <Icon className="mx-auto h-8 w-8 text-brand-200" />
      <p className="mt-2 text-3xl font-bold text-white">{value}</p>
      <p className="text-sm text-brand-100">{label}</p>
    </div>
  );
}

export default function Home() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await eventService.list({ status: "published", limit: 6, sort: "startDate" });
        if (active) setEvents(res.data || res || []);
      } catch {
        if (active) setEvents([]);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-accent-600">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 20% 30%, white 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
        <div className="relative mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 lg:py-32">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-medium text-white backdrop-blur">
            <Star className="h-4 w-4" /> Your campus events, all in one place
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl">
            Discover Events. Connect. Participate.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-brand-100">
            Find hackathons, workshops, fests, and seminars happening around you. Register in seconds and get your digital ticket instantly.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button to="/events" size="lg" className="!bg-white !text-brand-700 hover:!bg-brand-50">
              Explore Events <ArrowRight className="h-5 w-5" />
            </Button>
            <Button to="/register" size="lg" variant="outline" className="!border-white/60 !text-white hover:!bg-white/10">
              Get Started
            </Button>
          </div>
        </div>
      </section>

      {/* Featured / Upcoming events */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white sm:text-3xl">Upcoming Events</h2>
            <p className="mt-1 text-slate-500 dark:text-slate-400">Fresh events you won't want to miss.</p>
          </div>
          <Link to="/events" className="hidden text-sm font-semibold text-brand-600 hover:underline sm:inline">
            View all →
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)
          ) : events.length > 0 ? (
            events.map((ev) => <EventCard key={ev._id || ev.id} event={ev} />)
          ) : (
            <div className="col-span-full rounded-xl border border-dashed border-slate-300 dark:border-slate-700 py-14 text-center text-slate-500">
              No events published yet. Check back soon!
            </div>
          )}
        </div>
      </section>

      {/* Categories */}
      <section className="bg-white dark:bg-slate-900/50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-bold text-slate-800 dark:text-white sm:text-3xl">Popular Categories</h2>
          <p className="mt-1 text-center text-slate-500 dark:text-slate-400">Explore events by what interests you.</p>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((c) => (
              <Link
                key={c.name}
                to={`/events?category=${encodeURIComponent(c.name)}`}
                className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-center transition-all hover:-translate-y-1 hover:shadow-md"
              >
                <span className={`mx-auto mb-3 grid h-12 w-12 place-items-center rounded-lg bg-gradient-to-br ${c.tone} text-white`}>
                  <c.icon className="h-6 w-6" />
                </span>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{c.name}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 className="text-center text-2xl font-bold text-slate-800 dark:text-white sm:text-3xl">Why Choose EventHub</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {whyChoose.map((f) => (
            <div key={f.title} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
              <span className="grid h-11 w-11 place-items-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300">
                <f.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-semibold text-slate-800 dark:text-white">{f.title}</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white dark:bg-slate-900/50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-bold text-slate-800 dark:text-white sm:text-3xl">How It Works</h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <div key={s.title} className="relative text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-600 text-white">
                  <s.icon className="h-7 w-7" />
                </span>
                <span className="absolute left-1/2 top-0 -ml-16 text-5xl font-black text-slate-100 dark:text-slate-800">{i + 1}</span>
                <h3 className="mt-4 font-semibold text-slate-800 dark:text-white">{s.title}</h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-gradient-to-r from-brand-700 to-accent-600 py-14">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-8 px-4 sm:grid-cols-4">
          <Stat icon={CalendarDays} value="120+" label="Events Hosted" />
          <Stat icon={Users} value="8,500+" label="Participants" />
          <Stat icon={Building2} value="45+" label="Organizers" />
          <Stat icon={Trophy} value="30+" label="Competitions" />
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 className="text-center text-2xl font-bold text-slate-800 dark:text-white sm:text-3xl">What People Say</h2>
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {testimonials.map((t) => (
            <div key={t.name} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
              <div className="flex gap-1 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
              </div>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">"{t.text}"</p>
              <div className="mt-4 flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300 font-semibold">
                  {t.name.charAt(0)}
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-white">{t.name}</p>
                  <p className="text-xs text-slate-400">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="bg-white dark:bg-slate-900/50 py-16">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white sm:text-3xl">Stay in the loop</h2>
          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Subscribe to get notified about new events and registration openings.
          </p>
          <form
            onSubmit={(e) => e.preventDefault()}
            className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row"
          >
            <input
              type="email"
              required
              placeholder="you@college.edu"
              className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <Button type="submit">Subscribe</Button>
          </form>
        </div>
      </section>
    </div>
  );
}

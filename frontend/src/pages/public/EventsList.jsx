import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, CalendarX } from "lucide-react";
import EventCard from "../../components/EventCard.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import { SkeletonCard, EmptyState, ErrorState } from "../../components/ui/Misc.jsx";
import { Select } from "../../components/ui/Input.jsx";
import { eventService } from "../../services/eventService.js";
import { EVENT_CATEGORIES, EVENT_TYPES, PAGE_SIZE } from "../../utils/constants.js";

export default function EventsList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [events, setEvents] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const category = searchParams.get("category") || "";
  const type = searchParams.get("type") || "";
  const sort = searchParams.get("sort") || "startDate";
  const search = searchParams.get("search") || "";
  const page = Number(searchParams.get("page") || 1);

  const [searchInput, setSearchInput] = useState(search);

  const params = useMemo(
    () => ({ status: "published", category, eventType: type, sort, search, page, limit: PAGE_SIZE }),
    [category, type, sort, search, page]
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    (async () => {
      try {
        const res = await eventService.list(params);
        if (!active) return;
        setEvents(res.data || res || []);
        setTotalPages(res.totalPages || 1);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [params]);

  function update(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setSearchParams(next);
  }

  function onSearchSubmit(e) {
    e.preventDefault();
    update("search", searchInput.trim());
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Explore Events</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">Find and register for events happening around you.</p>
      </div>

      {/* Filters */}
      <div className="mb-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_auto_auto_auto] md:items-end">
          <form onSubmit={onSearchSubmit} className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search events by name..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </form>
          <Select value={category} onChange={(e) => update("category", e.target.value)} aria-label="Category">
            <option value="">All categories</option>
            {EVENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
          <Select value={type} onChange={(e) => update("type", e.target.value)} aria-label="Type">
            <option value="">All types</option>
            {EVENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </Select>
          <Select value={sort} onChange={(e) => update("sort", e.target.value)} aria-label="Sort">
            <option value="startDate">Soonest first</option>
            <option value="-startDate">Latest first</option>
            <option value="-createdAt">Newly added</option>
            <option value="price">Price: low to high</option>
          </Select>
        </div>
        {(category || type || search) && (
          <button
            onClick={() => { setSearchInput(""); setSearchParams({}); }}
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" /> Clear filters
          </button>
        )}
      </div>

      {error ? (
        <ErrorState message={error} onRetry={() => update("page", "1")} />
      ) : loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : events.length === 0 ? (
        <EmptyState icon={CalendarX} title="No events found" message="Try adjusting your search or filters." />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((ev) => <EventCard key={ev._id || ev.id} event={ev} />)}
          </div>
          <Pagination page={page} totalPages={totalPages} onChange={(p) => update("page", String(p))} />
        </>
      )}
    </div>
  );
}

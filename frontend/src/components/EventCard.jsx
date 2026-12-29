import { Link } from "react-router-dom";
import { Calendar, MapPin, Users, Wifi } from "lucide-react";
import { Badge } from "./ui/Misc.jsx";
import { formatDateTime, formatPrice, seatsLeft } from "../utils/format.js";

export default function EventCard({ event }) {
  const left = seatsLeft(event);
  const isFull = left === 0;
  const banner = event.banner || event.image;

  return (
    <Link
      to={`/events/${event.slug || event._id || event.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative h-44 overflow-hidden bg-gradient-to-br from-brand-500 to-accent-600">
        {banner ? (
          <img src={banner} alt={event.title} className="h-full w-full object-cover transition-transform group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center text-white/90">
            <Calendar className="h-12 w-12" />
          </div>
        )}
        <div className="absolute left-3 top-3">
          <Badge tone="purple">{event.category || "Event"}</Badge>
        </div>
        {event.eventType && (
          <div className="absolute right-3 top-3">
            <Badge tone="brand">
              {event.eventType === "Online" && <Wifi className="mr-1 h-3 w-3" />}
              {event.eventType}
            </Badge>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 text-base font-semibold text-slate-800 dark:text-white group-hover:text-brand-600">
          {event.title}
        </h3>

        <div className="mt-3 space-y-1.5 text-sm text-slate-500 dark:text-slate-400">
          <p className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0" /> {formatDateTime(event.startDate)}
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0" /> {event.location || (event.eventType === "Online" ? "Online" : "TBA")}
          </p>
          {left !== null && (
            <p className="flex items-center gap-2">
              <Users className="h-4 w-4 shrink-0" />
              {isFull ? <span className="text-red-500 font-medium">Sold out</span> : `${left} seats left`}
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3">
          <span className="font-bold text-slate-800 dark:text-white">{formatPrice(event.price)}</span>
          <span className="text-sm font-semibold text-brand-600 group-hover:underline">View details →</span>
        </div>
      </div>
    </Link>
  );
}

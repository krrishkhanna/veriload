import type { EventLogEntry } from "../types/verification";

interface EventLogFeedProps {
  events: EventLogEntry[];
}

export function EventLogFeed({ events }: EventLogFeedProps) {
  return (
    <div className="glass-panel rounded-[22px] p-5 shadow-panel">
      <div className="ops-label">Event Log</div>
      <div className="mt-4 space-y-2">
        {events.map((event, index) => (
          <div
            key={`${event.time}-${event.message}-${index}`}
            className="grid grid-cols-[56px_1fr] gap-3 rounded-[14px] border border-white/10 bg-white/[0.025] px-4 py-3 text-sm"
          >
            <span className="text-slate-500">{event.time}</span>
            <span
              className={
                event.tone === "success"
                  ? "text-success"
                  : event.tone === "warning"
                    ? "text-warning"
                    : event.tone === "danger"
                      ? "text-danger"
                      : "text-slate-300"
              }
            >
              {event.message}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

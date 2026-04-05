"use client";

import { useTransition } from "react";
import { markTaskDone, revertTask } from "@/lib/actions/tasks";

type TaskCardProps = {
  id: string;
  name: string;
  frequency: string | null;
  nextDue: Date | null;
  completedAt: Date | null;
  status: "overdue" | "today" | "upcoming" | "done";
  contractorName?: string;
};

const statusStyles = {
  overdue: {
    dot: "bg-terracotta",
    stripe: "before:bg-terracotta",
    pill: "bg-terracotta-light text-terracotta",
    statusText: "text-terracotta",
  },
  today: {
    dot: "bg-sage",
    stripe: "before:bg-sage",
    pill: "bg-sage-light text-sage-deep",
    statusText: "text-sage-deep",
  },
  upcoming: {
    dot: "bg-warm-gray-light",
    stripe: "before:bg-cream-dark",
    pill: "bg-cream-dark text-warm-gray",
    statusText: "text-warm-gray",
  },
  done: {
    dot: "bg-sage",
    stripe: "before:bg-sage",
    pill: "bg-sage-light text-sage-deep",
    statusText: "text-warm-gray",
  },
};

function getDaysOverdue(dueDate: Date): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);
  const diffTime = today.getTime() - due.getTime();
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
}

function getDaysUntilDue(dueDate: Date): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);
  const diffTime = due.getTime() - today.getTime();
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
}

export function TaskCard({
  id,
  name,
  frequency,
  nextDue,
  completedAt,
  status,
  contractorName,
}: TaskCardProps) {
  const [isPending, startTransition] = useTransition();
  const styles = statusStyles[status];

  let statusLabel = "";
  if (status === "overdue" && nextDue) {
    const days = getDaysOverdue(nextDue);
    statusLabel = days === 1 ? "1 day overdue" : `${days} days overdue`;
  } else if (status === "today") {
    statusLabel = "Due today";
  } else if (status === "upcoming" && nextDue) {
    const days = getDaysUntilDue(nextDue);
    statusLabel = days === 1 ? "Due in 1 day" : `Due in ${days} days`;
  } else if (status === "upcoming" && !nextDue) {
    statusLabel = "No due date";
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const handleMarkDone = () => {
    startTransition(() => {
      markTaskDone(id);
    });
  };

  const handleRevert = () => {
    startTransition(() => {
      revertTask(id);
    });
  };

  return (
    <div
      className={`task-card relative bg-white rounded-[20px] px-6 py-5 shadow-[0_2px_16px_rgba(0,0,0,0.035)] transition-all duration-300 hover:shadow-[0_8px_32px_rgba(0,0,0,0.07)] hover:-translate-y-0.5 cursor-pointer flex items-center gap-5 before:content-[''] before:absolute before:top-0 before:left-0 before:bottom-0 before:w-1 ${styles.stripe} ${status === "done" ? "opacity-70" : ""}`}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-2 flex-wrap">
          <span className={`font-semibold text-[0.92rem] leading-snug ${status === "done" ? "line-through text-warm-gray" : "text-charcoal"}`}>
            {name}
          </span>
          {frequency && (
            <span className={`text-[0.68rem] font-semibold px-2.5 py-[0.2rem] rounded-full whitespace-nowrap ${styles.pill}`}>
              {frequency}
            </span>
          )}
        </div>
        <div className="flex items-center gap-4flex-wrap">
          <span className={`text-[0.73rem] font-semibold ${styles.statusText}`}>
            {statusLabel}
          </span>
          {nextDue && (
            <span className="flex items-center gap-[0.3rem] text-[0.76rem] text-warm-gray">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                <line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/>
                <line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              {formatDate(nextDue)}
            </span>
          )}
          {contractorName && (
            <span className="flex items-center gap-[0.3rem] text-[0.76rem] text-warm-gray">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              {contractorName}
            </span>
          )}
        </div>
      </div>
      <div className="flex-shrink-0">
        {status === "done" ? (
          <button
            onClick={handleRevert}
            disabled={isPending}
            className="inline-flex items-center gap-[0.35rem] px-4 py-[0.45rem] rounded-full border-[1.5px] border-cream-dark bg-cream text-[0.76rem] font-semibold text-warm-gray cursor-pointer transition-all duration-200 hover:border-sage hover:text-sage-deep hover:bg-sage-light disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 7v6h6"/>
              <path d="M21 17a10 10 0 0 0-15.88-8.13L3 9"/>
              <path d="M21 7a10 10 0 0 1-15.88 8.13L3 15"/>
            </svg>
            Revert
          </button>
        ) : (
          <button
            onClick={handleMarkDone}
            disabled={isPending}
            className="inline-flex items-center gap-[0.35rem] px-4 py-[0.45rem] rounded-full border-[1.5px] border-cream-dark bg-cream text-[0.76rem] font-semibold text-warm-gray cursor-pointer transition-all duration-200 hover:border-sage hover:text-sage-deep hover:bg-sage-light disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            Mark done
          </button>
        )}
      </div>
    </div>
  );
}
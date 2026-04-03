"use client";

import { formatDistanceToNow, isPast, isToday, isFuture, format } from "date-fns";

export type TaskStatus = "overdue" | "due_today" | "upcoming" | "done";

interface TaskReminder {
  daysBefore: number;
}

interface Task {
  id: string;
  name: string;
  description?: string | null;
  nextDue: Date | string | null;
  recurrenceRule?: string | null;
  contractor?: {
    id: string;
    name: string;
  } | null;
  reminders?: TaskReminder[];
  completedAt?: Date | string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

interface TaskCardProps {
  task: Task;
  onMarkDone?: (taskId: string) => void;
  showDoneButton?: boolean;
  onClick?: () => void;
}

const FREQUENCY_LABELS: Record<string, string> = {
  "FREQ=DAILY": "Daily",
  "FREQ=WEEKLY": "Weekly",
  "FREQ=MONTHLY": "Monthly",
  "FREQ=YEARLY": "Yearly",
};

export function TaskCard({
  task,
  onMarkDone,
  showDoneButton = true,
  onClick,
}: TaskCardProps) {
  // Calculate status
  let status: TaskStatus = "upcoming";
  const nextDue = task.nextDue ? new Date(task.nextDue) : null;
  const completedAt = task.completedAt ? new Date(task.completedAt) : null;

  if (completedAt) {
    status = "done";
  } else if (nextDue) {
    if (isPast(nextDue)) {
      status = "overdue";
    } else if (isToday(nextDue)) {
      status = "due_today";
    } else if (isFuture(nextDue)) {
      status = "upcoming";
    }
  }

  // Get status border color
  const borderColors: Record<TaskStatus, string> = {
    overdue: "bg-terracotta",
    due_today: "bg-sage",
    upcoming: "bg-cream-dark",
    done: "bg-sage",
  };

  // Get frequency label
  const frequencyLabel = task.recurrenceRule
    ? FREQUENCY_LABELS[task.recurrenceRule] || "Custom"
    : "One-time";

  // Format due date
  let dueText = "";
  if (status === "done") {
    dueText = `Completed on ${format(completedAt!, "MMM DD, YYYY")}`;
  } else if (nextDue) {
    const distance = formatDistanceToNow(nextDue, { addSuffix: true });
    if (status === "overdue") {
      dueText = `Overdue by ${distance.replace("ago", "")}`;
    } else {
      dueText = `Due ${distance}`;
    }
  } else {
    dueText = "No due date";
  }

  // Handle card click
  const handleClick = (e: React.MouseEvent) => {
    onClick?.();
  };

  // Handle mark done (stop propagation to prevent card click)
  const handleMarkDone = (e: React.MouseEvent) => {
    e.stopPropagation();
    onMarkDone?.(task.id);
  };

  return (
    <div
      onClick={handleClick}
      className={`
        relative bg-white shadow-sm rounded-lg p-6
        hover:shadow-md transition-shadow cursor-pointer
        border-l-4 ${borderColors[status]}
      `}
    >
      {/* Task name */}
      <h3 className="text-charcoal font-semibold text-lg mb-2">
        {task.name}
      </h3>

      {/* Description */}
      {task.description && (
        <p className="text-warm-gray text-sm mb-3 line-clamp-2">
          {task.description}
        </p>
      )}

      {/* Due date */}
      <p className={`text-sm mb-3 ${
        status === "overdue" ? "text-terracotta" :
        status === "due_today" ? "text-sage" :
        "text-warm-gray"
      }`}>
        {dueText}
      </p>

      {/* Frequency pill */}
      <div className="inline-flex items-center px-3 py-1 bg-cream-dark rounded-full text-xs font-medium text-warm-gray mb-3">
        {frequencyLabel}
      </div>

      {/* Contractor link */}
      {task.contractor && (
        <div className="mb-3">
          <a
            href={`/contractors/${task.contractor.id}`}
            onClick={(e) => e.stopPropagation()}
            className="text-sage text-sm hover:underline"
          >
            {task.contractor.name}
          </a>
        </div>
      )}

      {/* Reminder pills */}
      {task.reminders && task.reminders.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {task.reminders.map((reminder, index) => {
            let label = "";
            if (reminder.daysBefore === 0) {
              label = "On the day";
            } else if (reminder.daysBefore < 0) {
              label = `${Math.abs(reminder.daysBefore)}d before`;
            } else {
              label = `${reminder.daysBefore}d after`;
            }
            return (
              <span
                key={index}
                className="inline-flex items-center px-2 py-1 bg-terracotta-light text-terracotta rounded-full text-xs"
              >
                {label}
              </span>
            );
          })}
        </div>
      )}

      {/* Mark done button */}
      {showDoneButton && status !== "done" && (
        <button
          onClick={handleMarkDone}
          className="w-full border-2 border-sage text-sage rounded-[14px] py-2 px-4 font-semibold text-sm hover:bg-sage hover:text-white transition-colors"
        >
          Mark as Done
        </button>
      )}
    </div>
  );
}

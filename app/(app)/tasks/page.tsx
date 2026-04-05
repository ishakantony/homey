import { redirect } from "next/navigation";
import { headers, cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { tasks, homes } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { isToday, isPast, differenceInDays, format } from "date-fns";
import { TaskActionButton } from "@/components/tasks/TaskActionButton";

type TaskStatus = "overdue" | "today" | "upcoming" | "done";

function deriveStatus(task: {
  completedAt: Date | null;
  nextDue: string | null;
}): TaskStatus {
  if (task.completedAt !== null) return "done";
  if (!task.nextDue) return "upcoming";
  // nextDue is a date string "YYYY-MM-DD" from postgres date column
  const due = new Date(task.nextDue + "T00:00:00");
  if (isToday(due)) return "today";
  if (isPast(due)) return "overdue";
  return "upcoming";
}

function statusLabel(
  status: TaskStatus,
  nextDue: string | null
): string {
  if (status === "done") return "Done";
  if (status === "today") return "Due today";
  if (status === "overdue") {
    if (!nextDue) return "Overdue";
    const due = new Date(nextDue + "T00:00:00");
    const days = differenceInDays(new Date(), due);
    return days === 1 ? "1 day overdue" : `${days} days overdue`;
  }
  // upcoming
  if (!nextDue) return "No due date";
  const due = new Date(nextDue + "T00:00:00");
  const days = differenceInDays(due, new Date());
  return days === 0 ? "Due today" : days === 1 ? "Due in 1 day" : `Due in ${days} days`;
}

function formatDueDate(nextDue: string | null): string | null {
  if (!nextDue) return null;
  const due = new Date(nextDue + "T00:00:00");
  return format(due, "MMM d, yyyy");
}

export default async function TasksPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  // Resolve active home (same pattern as layout.tsx)
  const userHomes = await db
    .select()
    .from(homes)
    .where(eq(homes.userId, session.user.id))
    .orderBy(homes.createdAt);

  if (userHomes.length === 0) redirect("/create-home");

  const cookieStore = await cookies();
  const activeHomeId = cookieStore.get("homey_active_home")?.value;

  const activeHome =
    userHomes.find((h) => h.id === activeHomeId) ??
    [...userHomes].sort(
      (a, b) => (b.lastUsedAt?.getTime() ?? 0) - (a.lastUsedAt?.getTime() ?? 0)
    )[0];

  const allTasks = await db
    .select()
    .from(tasks)
    .where(eq(tasks.homeId, activeHome.id));

  if (allTasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6">
        <div
          style={{
            width: 64,
            height: 64,
            background: "var(--sage-light)",
            borderRadius: 20,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 1.25rem",
          }}
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--sage-deep)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 11l3 3L22 4" />
            <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
          </svg>
        </div>
        <h2
          style={{
            fontFamily: "var(--font-dm-serif-display), serif",
            fontSize: "1.25rem",
            color: "var(--charcoal)",
            marginBottom: "0.4rem",
          }}
        >
          No tasks yet
        </h2>
        <p style={{ color: "var(--warm-gray)", fontSize: "0.88rem", maxWidth: 320 }}>
          Maintenance tasks for this home will appear here.
        </p>
      </div>
    );
  }

  type TaskWithStatus = (typeof allTasks)[number] & { status: TaskStatus };

  const tasksWithStatus: TaskWithStatus[] = allTasks.map((t) => ({
    ...t,
    status: deriveStatus(t),
  }));

  const overdue = tasksWithStatus.filter((t) => t.status === "overdue");
  const dueToday = tasksWithStatus.filter((t) => t.status === "today");
  const upcoming = tasksWithStatus.filter((t) => t.status === "upcoming");
  const done = tasksWithStatus.filter((t) => t.status === "done");

  const stripeColors: Record<TaskStatus, string> = {
    overdue: "var(--terracotta)",
    today: "var(--sage)",
    upcoming: "var(--cream-dark)",
    done: "var(--sage)",
  };

  const freqPillStyles: Record<
    TaskStatus,
    { background: string; color: string }
  > = {
    overdue: { background: "var(--terracotta-light)", color: "var(--terracotta)" },
    today: { background: "var(--sage-light)", color: "var(--sage-deep)" },
    upcoming: { background: "var(--cream-dark)", color: "var(--warm-gray)" },
    done: { background: "var(--sage-light)", color: "var(--sage-deep)" },
  };

  const statusLabelColors: Record<TaskStatus, string> = {
    overdue: "var(--terracotta)",
    today: "var(--sage-deep)",
    upcoming: "var(--warm-gray)",
    done: "var(--sage-deep)",
  };

  const dotColors: Record<TaskStatus, string> = {
    overdue: "var(--terracotta)",
    today: "var(--sage)",
    upcoming: "var(--warm-gray-light)",
    done: "var(--sage)",
  };

  function TaskCard({ task }: { task: TaskWithStatus }) {
    const stripe = stripeColors[task.status];
    const freqStyle = freqPillStyles[task.status];
    const labelColor = statusLabelColors[task.status];
    const label = statusLabel(task.status, task.nextDue);
    const dueDateFormatted = formatDueDate(task.nextDue);

    return (
      <div
        style={{
          background: "var(--white)",
          borderRadius: 20,
          padding: "1.25rem 1.5rem",
          boxShadow: "0 2px 16px rgba(0,0,0,0.035)",
          position: "relative",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          gap: "1.25rem",
          opacity: task.status === "done" ? 0.7 : 1,
        }}
      >
        {/* Left color stripe */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            bottom: 0,
            width: 4,
            background: stripe,
          }}
        />

        {/* Card body */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Top row: name + frequency pill */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              marginBottom: "0.5rem",
              flexWrap: "wrap",
            }}
          >
            <span
              style={{
                fontWeight: 600,
                fontSize: "0.92rem",
                color: task.status === "done" ? "var(--warm-gray)" : "var(--charcoal)",
                lineHeight: 1.35,
                textDecoration: task.status === "done" ? "line-through" : "none",
              }}
            >
              {task.name}
            </span>
            {task.frequency && (
              <span
                style={{
                  fontSize: "0.68rem",
                  fontWeight: 600,
                  padding: "0.2rem 0.6rem",
                  borderRadius: 100,
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                  ...freqStyle,
                }}
              >
                {task.frequency}
              </span>
            )}
          </div>

          {/* Meta row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "1rem",
              flexWrap: "wrap",
            }}
          >
            <span
              style={{
                fontSize: "0.73rem",
                fontWeight: 600,
                color: labelColor,
              }}
            >
              {label}
            </span>
            {dueDateFormatted && (
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.3rem",
                  fontSize: "0.76rem",
                  color: "var(--warm-gray)",
                }}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--warm-gray-light)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                {dueDateFormatted}
              </span>
            )}
          </div>
        </div>

        {/* Action button */}
        <div style={{ flexShrink: 0 }}>
          <TaskActionButton taskId={task.id} isDone={task.status === "done"} />
        </div>
      </div>
    );
  }

  type SectionProps = {
    status: TaskStatus;
    title: string;
    sectionTasks: TaskWithStatus[];
    animationDelay: string;
  };

  function Section({ status, title, sectionTasks, animationDelay }: SectionProps) {
    if (sectionTasks.length === 0) return null;
    const dotColor = dotColors[status];
    const count = sectionTasks.length;

    return (
      <div
        style={{
          marginBottom: "2rem",
          opacity: 0,
          animation: `fadeSlideUp 0.6s ${animationDelay} forwards`,
        }}
      >
        {/* Section header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.6rem",
            marginBottom: "1rem",
          }}
        >
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: dotColor,
              flexShrink: 0,
            }}
          />
          <h2
            style={{
              fontFamily: "var(--font-dm-serif-display), serif",
              fontSize: "1.15rem",
              color: "var(--charcoal)",
            }}
          >
            {title}
          </h2>
          <span
            style={{
              fontSize: "0.72rem",
              fontWeight: 600,
              color: "var(--warm-gray-light)",
              background: "var(--cream-dark)",
              padding: "0.2rem 0.6rem",
              borderRadius: 100,
            }}
          >
            {count} {count === 1 ? "task" : "tasks"}
          </span>
        </div>

        {/* Task list */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {sectionTasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: "2rem 2.5rem 3rem" }}>
      {/* Page header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "2rem",
          opacity: 0,
          animation: "fadeSlideUp 0.6s 0.3s forwards",
        }}
      >
        <h1
          style={{
            fontFamily: "var(--font-dm-serif-display), serif",
            fontSize: "1.75rem",
            color: "var(--charcoal)",
          }}
        >
          Tasks
        </h1>
      </div>

      {/* Stats row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "1rem",
          marginBottom: "2.25rem",
        }}
      >
        {/* Overdue stat */}
        <div
          style={{
            background: "var(--white)",
            borderRadius: 20,
            padding: "1.5rem",
            boxShadow: "0 4px 24px rgba(0,0,0,0.04)",
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            opacity: 0,
            animation: "fadeSlideUp 0.6s 0.35s forwards",
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              background: "var(--terracotta-light)",
              color: "var(--terracotta)",
            }}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span
              style={{
                fontFamily: "var(--font-dm-serif-display), serif",
                fontSize: "1.75rem",
                lineHeight: 1,
                color: "var(--charcoal)",
              }}
            >
              {overdue.length}
            </span>
            <span
              style={{
                fontSize: "0.78rem",
                color: "var(--warm-gray)",
                fontWeight: 500,
                marginTop: "0.2rem",
              }}
            >
              Overdue
            </span>
          </div>
        </div>

        {/* Due Today stat */}
        <div
          style={{
            background: "var(--white)",
            borderRadius: 20,
            padding: "1.5rem",
            boxShadow: "0 4px 24px rgba(0,0,0,0.04)",
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            opacity: 0,
            animation: "fadeSlideUp 0.6s 0.45s forwards",
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              background: "var(--sage-light)",
              color: "var(--sage-deep)",
            }}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span
              style={{
                fontFamily: "var(--font-dm-serif-display), serif",
                fontSize: "1.75rem",
                lineHeight: 1,
                color: "var(--charcoal)",
              }}
            >
              {dueToday.length}
            </span>
            <span
              style={{
                fontSize: "0.78rem",
                color: "var(--warm-gray)",
                fontWeight: 500,
                marginTop: "0.2rem",
              }}
            >
              Due Today
            </span>
          </div>
        </div>

        {/* Total stat */}
        <div
          style={{
            background: "var(--white)",
            borderRadius: 20,
            padding: "1.5rem",
            boxShadow: "0 4px 24px rgba(0,0,0,0.04)",
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            opacity: 0,
            animation: "fadeSlideUp 0.6s 0.55s forwards",
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              background: "var(--cream-dark)",
              color: "var(--warm-gray)",
            }}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 11l3 3L22 4" />
              <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
            </svg>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span
              style={{
                fontFamily: "var(--font-dm-serif-display), serif",
                fontSize: "1.75rem",
                lineHeight: 1,
                color: "var(--charcoal)",
              }}
            >
              {allTasks.length}
            </span>
            <span
              style={{
                fontSize: "0.78rem",
                color: "var(--warm-gray)",
                fontWeight: 500,
                marginTop: "0.2rem",
              }}
            >
              Total Tasks
            </span>
          </div>
        </div>
      </div>

      {/* Task sections */}
      <Section
        status="overdue"
        title="Overdue"
        sectionTasks={overdue}
        animationDelay="0.55s"
      />
      <Section
        status="today"
        title="Due Today"
        sectionTasks={dueToday}
        animationDelay="0.65s"
      />
      <Section
        status="upcoming"
        title="Upcoming"
        sectionTasks={upcoming}
        animationDelay="0.75s"
      />
      <Section
        status="done"
        title="Done"
        sectionTasks={done}
        animationDelay="0.85s"
      />
    </div>
  );
}

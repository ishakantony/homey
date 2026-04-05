import { redirect } from "next/navigation";
import { headers, cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { tasks, homes } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { format, isPast, isToday, isFuture, differenceInDays } from "date-fns";
import { TaskActionButton } from "@/components/tasks/TaskActionButton";

// Types for task groups
type TaskStatus = "overdue" | "today" | "upcoming" | "done";

interface TaskWithStatus {
  id: string;
  name: string;
  frequency: string | null;
  nextDue: Date | null;
  completedAt: Date | null;
  status: TaskStatus;
  statusLabel: string;
  dueDateFormatted: string | null;
}

// Database returns dates as strings, so we need a raw task type
interface RawTask {
  id: string;
  name: string;
  frequency: string | null;
  nextDue: string | null;
  completedAt: Date | null;
}

// SVG Icons
const ClockIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-[22px] h-[22px]"
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

const CalendarCheckIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-[22px] h-[22px]"
  >
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const ChecklistIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-[22px] h-[22px]"
  >
    <path d="M9 11l3 3L22 4" />
    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
  </svg>
);

const CalendarIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-[14px] h-[14px] flex-shrink-0 text-warm-gray-light"
  >
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

function getTaskStatus(
  completedAt: Date | null,
  nextDue: Date | null
): { status: TaskStatus; statusLabel: string } {
  if (completedAt !== null) {
    return { status: "done", statusLabel: "" };
  }

  if (!nextDue) {
    return { status: "upcoming", statusLabel: "No due date" };
  }

  if (isToday(nextDue)) {
    return { status: "today", statusLabel: "Due today" };
  }

  if (isPast(nextDue) && !isToday(nextDue)) {
    const days = Math.abs(differenceInDays(nextDue, new Date()));
    if (days === 1) {
      return { status: "overdue", statusLabel: "1 day overdue" };
    }
    if (days < 7) {
      return { status: "overdue", statusLabel: `${days} days overdue` };
    }
    if (days < 14) {
      return { status: "overdue", statusLabel: "1 week overdue" };
    }
    const weeks = Math.floor(days / 7);
    return { status: "overdue", statusLabel: `${weeks} weeks overdue` };
  }

  // Future date
  const days = differenceInDays(nextDue, new Date());
  if (days === 1) {
    return { status: "upcoming", statusLabel: "Due tomorrow" };
  }
  return { status: "upcoming", statusLabel: `Due in ${days} days` };
}

function formatDueDate(date: Date | null): string | null {
  if (!date) return null;
  return format(date, "MMM d, yyyy");
}

export default async function TasksPage() {
  // Auth guard
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login");
  }

  // Fetch all homes for this user
  const userHomes = await db
    .select()
    .from(homes)
    .where(eq(homes.userId, session.user.id))
    .orderBy(homes.createdAt);

  // Home guard
  if (userHomes.length === 0) {
    redirect("/create-home");
  }

  // Resolve active home: prefer cookie, fall back to most recently used, then first
  const cookieStore = await cookies();
  const activeHomeId = cookieStore.get("homey_active_home")?.value;

  const activeHome =
    userHomes.find((h) => h.id === activeHomeId) ??
    [...userHomes].sort(
      (a, b) => (b.lastUsedAt?.getTime() ?? 0) - (a.lastUsedAt?.getTime() ?? 0)
    )[0];

  // Fetch all tasks for the active home
  const rawTasks: RawTask[] = await db
    .select()
    .from(tasks)
    .where(eq(tasks.homeId, activeHome.id));

  // Process tasks with status
  const processedTasks: TaskWithStatus[] = rawTasks.map((task) => {
    // Convert string dates to Date objects
    const nextDueDate = task.nextDue ? new Date(task.nextDue) : null;
    const { status, statusLabel } = getTaskStatus(
      task.completedAt,
      nextDueDate
    );
    return {
      id: task.id,
      name: task.name,
      frequency: task.frequency,
      nextDue: nextDueDate,
      completedAt: task.completedAt,
      status,
      statusLabel,
      dueDateFormatted: formatDueDate(nextDueDate),
    };
  });

  // Group tasks
  const overdue = processedTasks.filter((t) => t.status === "overdue");
  const dueToday = processedTasks.filter((t) => t.status === "today");
  const upcoming = processedTasks.filter((t) => t.status === "upcoming");
  const done = processedTasks.filter((t) => t.status === "done");

  const totalTasks = processedTasks.length;

  // Empty state
  if (totalTasks === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6">
        <div className="w-12 h-12 rounded-2xl bg-sage-light flex items-center justify-center mb-4">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--sage-deep)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 11l3 3L22 4" />
            <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
          </svg>
        </div>
        <h2 className="font-serif text-xl text-charcoal mb-1">No tasks yet</h2>
        <p className="text-warm-gray text-sm max-w-[280px]">
          Maintenance tasks for this home will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="p-8 pb-12">
      {/* Page header */}
      <div
        className="flex items-center justify-between mb-8 opacity-0"
        style={{ animation: "fadeSlideUp 0.6s 0.3s forwards" }}
      >
        <h1 className="font-serif text-[1.75rem] text-charcoal">Maintenance Tasks</h1>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-9">
        {/* Overdue stat */}
        <div
          className="bg-white rounded-[20px] p-6 shadow-[0_4px_24px_rgba(0,0,0,0.04)] flex items-center gap-4 opacity-0 transition-transform duration-250 hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(0,0,0,0.07)]"
          style={{ animation: "fadeSlideUp 0.6s 0.35s forwards" }}
        >
          <div className="w-12 h-12 rounded-[14px] flex items-center justify-center flex-shrink-0 bg-terracotta-light text-terracotta">
            <ClockIcon />
          </div>
          <div className="flex flex-col">
            <div className="font-serif text-[1.75rem] leading-none text-charcoal">
              {overdue.length}
            </div>
            <div className="text-[0.78rem] text-warm-gray font-medium mt-0.5">
              Overdue
            </div>
          </div>
        </div>

        {/* Due Today stat */}
        <div
          className="bg-white rounded-[20px] p-6 shadow-[0_4px_24px_rgba(0,0,0,0.04)] flex items-center gap-4 opacity-0 transition-transform duration-250 hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(0,0,0,0.07)]"
          style={{ animation: "fadeSlideUp 0.6s 0.45s forwards" }}
        >
          <div className="w-12 h-12 rounded-[14px] flex items-center justify-center flex-shrink-0 bg-sage-light text-sage-deep">
            <CalendarCheckIcon />
          </div>
          <div className="flex flex-col">
            <div className="font-serif text-[1.75rem] leading-none text-charcoal">
              {dueToday.length}
            </div>
            <div className="text-[0.78rem] text-warm-gray font-medium mt-0.5">
              Due Today
            </div>
          </div>
        </div>

        {/* Total Tasks stat */}
        <div
          className="bg-white rounded-[20px] p-6 shadow-[0_4px_24px_rgba(0,0,0,0.04)] flex items-center gap-4 opacity-0 transition-transform duration-250 hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(0,0,0,0.07)]"
          style={{ animation: "fadeSlideUp 0.6s 0.55s forwards" }}
        >
          <div className="w-12 h-12 rounded-[14px] flex items-center justify-center flex-shrink-0 bg-cream-dark text-warm-gray">
            <ChecklistIcon />
          </div>
          <div className="flex flex-col">
            <div className="font-serif text-[1.75rem] leading-none text-charcoal">
              {totalTasks}
            </div>
            <div className="text-[0.78rem] text-warm-gray font-medium mt-0.5">
              Total Tasks
            </div>
          </div>
        </div>
      </div>

      {/* Overdue section */}
      {overdue.length > 0 && (
        <div
          className="mb-8 opacity-0"
          style={{ animation: "fadeSlideUp 0.6s 0.55s forwards" }}
        >
          <div className="flex items-center gap-[0.6rem] mb-4">
            <div className="w-2 h-2 rounded-full flex-shrink-0 bg-terracotta" />
            <h2 className="font-serif text-[1.15rem] text-charcoal">Overdue</h2>
            <span className="text-[0.72rem] font-semibold text-warm-gray-light bg-cream-dark px-[0.6rem] py-[0.2rem] rounded-full">
              {overdue.length} tasks
            </span>
          </div>
          <div className="flex flex-col gap-3">
            {overdue.map((task) => (
              <div
                key={task.id}
                className="relative bg-white rounded-[20px] px-6 py-5 shadow-[0_2px_16px_rgba(0,0,0,0.035)] overflow-hidden transition-all duration-250 hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(0,0,0,0.07)] flex items-center gap-5 before:content-[''] before:absolute before:top-0 before:left-0 before:bottom-0 before:w-1 before:bg-terracotta"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <span className="font-semibold text-[0.92rem] text-charcoal leading-tight">
                      {task.name}
                    </span>
                    {task.frequency && (
                      <span className="text-[0.68rem] font-semibold px-[0.6rem] py-[0.2rem] rounded-full whitespace-nowrap flex-shrink-0 bg-terracotta-light text-terracotta">
                        {task.frequency}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 flex-wrap">
                    <span className="text-[0.73rem] font-semibold text-terracotta">
                      {task.statusLabel}
                    </span>
                    {task.dueDateFormatted && (
                      <span className="flex items-center gap-[0.3rem] text-[0.76rem] text-warm-gray">
                        <CalendarIcon />
                        {task.dueDateFormatted}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <TaskActionButton taskId={task.id} isDone={false} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Due Today section */}
      {dueToday.length > 0 && (
        <div
          className="mb-8 opacity-0"
          style={{ animation: "fadeSlideUp 0.6s 0.65s forwards" }}
        >
          <div className="flex items-center gap-[0.6rem] mb-4">
            <div className="w-2 h-2 rounded-full flex-shrink-0 bg-sage" />
            <h2 className="font-serif text-[1.15rem] text-charcoal">Due Today</h2>
            <span className="text-[0.72rem] font-semibold text-warm-gray-light bg-cream-dark px-[0.6rem] py-[0.2rem] rounded-full">
              {dueToday.length} tasks
            </span>
          </div>
          <div className="flex flex-col gap-3">
            {dueToday.map((task) => (
              <div
                key={task.id}
                className="relative bg-white rounded-[20px] px-6 py-5 shadow-[0_2px_16px_rgba(0,0,0,0.035)] overflow-hidden transition-all duration-250 hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(0,0,0,0.07)] flex items-center gap-5 before:content-[''] before:absolute before:top-0 before:left-0 before:bottom-0 before:w-1 before:bg-sage"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <span className="font-semibold text-[0.92rem] text-charcoal leading-tight">
                      {task.name}
                    </span>
                    {task.frequency && (
                      <span className="text-[0.68rem] font-semibold px-[0.6rem] py-[0.2rem] rounded-full whitespace-nowrap flex-shrink-0 bg-sage-light text-sage-deep">
                        {task.frequency}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 flex-wrap">
                    <span className="text-[0.73rem] font-semibold text-sage-deep">
                      {task.statusLabel}
                    </span>
                    {task.dueDateFormatted && (
                      <span className="flex items-center gap-[0.3rem] text-[0.76rem] text-warm-gray">
                        <CalendarIcon />
                        {task.dueDateFormatted}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <TaskActionButton taskId={task.id} isDone={false} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upcoming section */}
      {upcoming.length > 0 && (
        <div
          className="mb-8 opacity-0"
          style={{ animation: "fadeSlideUp 0.6s 0.75s forwards" }}
        >
          <div className="flex items-center gap-[0.6rem] mb-4">
            <div className="w-2 h-2 rounded-full flex-shrink-0 bg-warm-gray-light" />
            <h2 className="font-serif text-[1.15rem] text-charcoal">Upcoming</h2>
            <span className="text-[0.72rem] font-semibold text-warm-gray-light bg-cream-dark px-[0.6rem] py-[0.2rem] rounded-full">
              {upcoming.length} tasks
            </span>
          </div>
          <div className="flex flex-col gap-3">
            {upcoming.map((task) => (
              <div
                key={task.id}
                className="relative bg-white rounded-[20px] px-6 py-5 shadow-[0_2px_16px_rgba(0,0,0,0.035)] overflow-hidden transition-all duration-250 hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(0,0,0,0.07)] flex items-center gap-5 before:content-[''] before:absolute before:top-0 before:left-0 before:bottom-0 before:w-1 before:bg-cream-dark"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <span className="font-semibold text-[0.92rem] text-charcoal leading-tight">
                      {task.name}
                    </span>
                    {task.frequency && (
                      <span className="text-[0.68rem] font-semibold px-[0.6rem] py-[0.2rem] rounded-full whitespace-nowrap flex-shrink-0 bg-cream-dark text-warm-gray">
                        {task.frequency}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 flex-wrap">
                    <span className="text-[0.73rem] font-semibold text-warm-gray">
                      {task.statusLabel}
                    </span>
                    {task.dueDateFormatted && (
                      <span className="flex items-center gap-[0.3rem] text-[0.76rem] text-warm-gray">
                        <CalendarIcon />
                        {task.dueDateFormatted}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <TaskActionButton taskId={task.id} isDone={false} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Done section */}
      {done.length > 0 && (
        <div
          className="mb-8 opacity-0"
          style={{ animation: "fadeSlideUp 0.6s 0.85s forwards" }}
        >
          <div className="flex items-center gap-[0.6rem] mb-4">
            <div className="w-2 h-2 rounded-full flex-shrink-0 bg-sage" />
            <h2 className="font-serif text-[1.15rem] text-charcoal">Done</h2>
            <span className="text-[0.72rem] font-semibold text-warm-gray-light bg-cream-dark px-[0.6rem] py-[0.2rem] rounded-full">
              {done.length} tasks
            </span>
          </div>
          <div className="flex flex-col gap-3">
            {done.map((task) => (
              <div
                key={task.id}
                className="relative bg-white rounded-[20px] px-6 py-5 shadow-[0_2px_16px_rgba(0,0,0,0.035)] overflow-hidden transition-all duration-250 hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(0,0,0,0.07)] flex items-center gap-5 opacity-70 before:content-[''] before:absolute before:top-0 before:left-0 before:bottom-0 before:w-1 before:bg-sage"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <span className="font-semibold text-[0.92rem] text-warm-gray leading-tight line-through">
                      {task.name}
                    </span>
                    {task.frequency && (
                      <span className="text-[0.68rem] font-semibold px-[0.6rem] py-[0.2rem] rounded-full whitespace-nowrap flex-shrink-0 bg-sage-light text-sage-deep">
                        {task.frequency}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 flex-wrap">
                    {task.dueDateFormatted && (
                      <span className="flex items-center gap-[0.3rem] text-[0.76rem] text-warm-gray">
                        <CalendarIcon />
                        {task.dueDateFormatted}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <TaskActionButton taskId={task.id} isDone={true} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

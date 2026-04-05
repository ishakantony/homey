import { redirect } from "next/navigation";
import { headers, cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { homes, tasks, type Task } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { format, isPast, isToday, differenceInDays, parseISO } from "date-fns";
import { TaskActionButton } from "@/components/tasks/TaskActionButton";

type TaskStatus = "overdue" | "today" | "upcoming" | "done";

function getTaskStatus(task: Task): TaskStatus {
  if (task.completedAt) return "done";
  if (!task.nextDue) return "upcoming";
  const dueDate = parseISO(task.nextDue);
  if (isToday(dueDate)) return "today";
  if (isPast(dueDate)) return "overdue";
  return "upcoming";
}

function getStatusLabel(task: Task, status: TaskStatus): string {
  if (status === "done") return "Completed";
  if (!task.nextDue) return "No due date";
  const dueDate = parseISO(task.nextDue);
  if (status === "overdue") {
    const days = differenceInDays(new Date(), dueDate);
    return days === 1 ? "Overdue" : `${days} days overdue`;
  }
  if (status === "today") return "Due today";
  const days = differenceInDays(dueDate, new Date());
  return days === 1 ? "Due tomorrow" : `Due in ${days} days`;
}

function formatDueDate(nextDue: string | null): string {
  if (!nextDue) return "No due date";
  return format(parseISO(nextDue), "MMM d, yyyy");
}

export default async function TasksPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const cookieStore = await cookies();
  const activeHomeId = cookieStore.get("homey_active_home")?.value;

  const userHomes = await db
    .select()
    .from(homes)
    .where(eq(homes.userId, session.user.id));

  const activeHome =
    userHomes.find((h) => h.id === activeHomeId) ??
    [...userHomes].sort(
      (a, b) => (b.lastUsedAt?.getTime() ?? 0) - (a.lastUsedAt?.getTime() ?? 0)
    )[0];

  if (!activeHome) redirect("/create-home");

  const allTasks = await db
    .select()
    .from(tasks)
    .where(eq(tasks.homeId, activeHome.id));

  if (allTasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6">
        <div className="w-12 h-12 rounded-2xl bg-sage-light flex items-center justify-center mb-4">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--sage-deep)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 11l3 3L22 4" />
            <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
          </svg>
        </div>
        <h2 className="font-[family-name:var(--font-dm-serif-display)] text-xl text-charcoal mb-1">
          No tasks yet
        </h2>
        <p className="text-warm-gray text-sm max-w-[280px]">
          Maintenance tasks for this home will appear here.
        </p>
      </div>
    );
  }

  // Group tasks by status
  const grouped: Record<TaskStatus, Task[]> = { overdue: [], today: [], upcoming: [], done: [] };
  for (const task of allTasks) {
    grouped[getTaskStatus(task)].push(task);
  }

  const overdueCount = grouped.overdue.length;
  const todayCount = grouped.today.length;
  const totalCount = allTasks.length;

  const sections: { key: TaskStatus; title: string; dotClass: string; cardClass: string; tasks: Task[] }[] = [
    { key: "overdue", title: "Overdue", dotClass: "bg-terracotta", cardClass: "overdue", tasks: grouped.overdue },
    { key: "today", title: "Due Today", dotClass: "bg-sage", cardClass: "today", tasks: grouped.today },
    { key: "upcoming", title: "Upcoming", dotClass: "bg-warm-gray-light", cardClass: "upcoming", tasks: grouped.upcoming },
    { key: "done", title: "Done", dotClass: "bg-sage", cardClass: "done", tasks: grouped.done },
  ];

  return (
    <div className="p-[2rem_2.5rem_3rem]">
      {/* Page Header */}
      <div
        className="flex items-center justify-between mb-8 opacity-0"
        style={{ animation: "fadeSlideUp 0.6s 0.3s forwards" }}
      >
        <h1 className="font-[family-name:var(--font-dm-serif-display)] text-[1.75rem] text-charcoal">
          Tasks
        </h1>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4 mb-[2.25rem]">
        {/* Overdue */}
        <div
          className="bg-white rounded-[20px] p-6 shadow-[0_4px_24px_rgba(0,0,0,0.04)] flex items-center gap-4 transition-all duration-[250ms] hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(0,0,0,0.07)] opacity-0"
          style={{ animation: "fadeSlideUp 0.6s 0.35s forwards" }}
        >
          <div className="w-12 h-12 rounded-[14px] bg-terracotta-light text-terracotta flex items-center justify-center shrink-0">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
          </div>
          <div className="flex flex-col">
            <span className="font-[family-name:var(--font-dm-serif-display)] text-[1.75rem] leading-none text-charcoal">{overdueCount}</span>
            <span className="text-[0.78rem] text-warm-gray font-medium mt-[0.2rem]">Overdue</span>
          </div>
        </div>

        {/* Due Today */}
        <div
          className="bg-white rounded-[20px] p-6 shadow-[0_4px_24px_rgba(0,0,0,0.04)] flex items-center gap-4 transition-all duration-[250ms] hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(0,0,0,0.07)] opacity-0"
          style={{ animation: "fadeSlideUp 0.6s 0.45s forwards" }}
        >
          <div className="w-12 h-12 rounded-[14px] bg-sage-light text-sage-deep flex items-center justify-center shrink-0">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
          </div>
          <div className="flex flex-col">
            <span className="font-[family-name:var(--font-dm-serif-display)] text-[1.75rem] leading-none text-charcoal">{todayCount}</span>
            <span className="text-[0.78rem] text-warm-gray font-medium mt-[0.2rem]">Due Today</span>
          </div>
        </div>

        {/* Total */}
        <div
          className="bg-white rounded-[20px] p-6 shadow-[0_4px_24px_rgba(0,0,0,0.04)] flex items-center gap-4 transition-all duration-[250ms] hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(0,0,0,0.07)] opacity-0"
          style={{ animation: "fadeSlideUp 0.6s 0.55s forwards" }}
        >
          <div className="w-12 h-12 rounded-[14px] bg-cream-dark text-warm-gray flex items-center justify-center shrink-0">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" /></svg>
          </div>
          <div className="flex flex-col">
            <span className="font-[family-name:var(--font-dm-serif-display)] text-[1.75rem] leading-none text-charcoal">{totalCount}</span>
            <span className="text-[0.78rem] text-warm-gray font-medium mt-[0.2rem]">Total Tasks</span>
          </div>
        </div>
      </div>

      {/* Task Sections */}
      {sections.map((section, sectionIdx) => {
        if (section.tasks.length === 0) return null;
        const delayS = 0.55 + sectionIdx * 0.1;
        return (
          <div
            key={section.key}
            className="mb-8 opacity-0"
            style={{ animation: `fadeSlideUp 0.6s ${delayS}s forwards` }}
          >
            {/* Section Header */}
            <div className="flex items-center gap-[0.6rem] mb-4">
              <div className={`w-2 h-2 rounded-full shrink-0 ${section.dotClass}`} />
              <h2 className="font-[family-name:var(--font-dm-serif-display)] text-[1.15rem] text-charcoal">
                {section.title}
              </h2>
              <span className="text-[0.72rem] font-semibold text-warm-gray-light bg-cream-dark px-[0.6rem] py-[0.2rem] rounded-full">
                {section.tasks.length} {section.tasks.length === 1 ? "task" : "tasks"}
              </span>
            </div>

            {/* Task List */}
            <div className="flex flex-col gap-3">
              {section.tasks.map((task) => {
                const status = section.key;
                const isDone = status === "done";
                return (
                  <div
                    key={task.id}
                    className={`bg-white rounded-[20px] px-6 py-5 shadow-[0_2px_16px_rgba(0,0,0,0.035)] relative overflow-hidden transition-all duration-[250ms] hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(0,0,0,0.07)] flex items-center gap-5 ${isDone ? "opacity-70" : ""}`}
                  >
                    {/* Left stripe */}
                    <div
                      className={`absolute top-0 left-0 bottom-0 w-1 ${
                        status === "overdue"
                          ? "bg-terracotta"
                          : status === "today"
                            ? "bg-sage"
                            : status === "done"
                              ? "bg-sage"
                              : "bg-cream-dark"
                      }`}
                    />

                    {/* Card body */}
                    <div className="flex-1 min-w-0">
                      {/* Top row */}
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <span className={`font-semibold text-[0.92rem] leading-[1.35] ${isDone ? "line-through text-warm-gray" : "text-charcoal"}`}>
                          {task.name}
                        </span>
                        {task.frequency && (
                          <span
                            className={`text-[0.68rem] font-semibold px-[0.6rem] py-[0.2rem] rounded-full whitespace-nowrap shrink-0 ${
                              status === "overdue"
                                ? "bg-terracotta-light text-terracotta"
                                : status === "today"
                                  ? "bg-sage-light text-sage-deep"
                                  : status === "done"
                                    ? "bg-sage-light text-sage-deep"
                                    : "bg-cream-dark text-warm-gray"
                            }`}
                          >
                            {task.frequency}
                          </span>
                        )}
                      </div>

                      {/* Meta row */}
                      <div className="flex items-center gap-4 flex-wrap">
                        <span
                          className={`text-[0.73rem] font-semibold ${
                            status === "overdue"
                              ? "text-terracotta"
                              : status === "today"
                                ? "text-sage-deep"
                                : "text-warm-gray"
                          }`}
                        >
                          {getStatusLabel(task, status)}
                        </span>
                        <span className="flex items-center gap-[0.3rem] text-[0.76rem] text-warm-gray">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--warm-gray-light)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                            <line x1="16" y1="2" x2="16" y2="6" />
                            <line x1="8" y1="2" x2="8" y2="6" />
                            <line x1="3" y1="10" x2="21" y2="10" />
                          </svg>
                          {formatDueDate(task.nextDue)}
                        </span>
                      </div>
                    </div>

                    {/* Action button */}
                    <div className="shrink-0">
                      <TaskActionButton
                        taskId={task.id}
                        action={isDone ? "revert" : "done"}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

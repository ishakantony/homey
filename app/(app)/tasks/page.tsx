import { headers, cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { tasks, homes } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { isPast, isToday, differenceInDays } from "date-fns";
import { TaskCard } from "@/components/tasks/TaskCard";

type TaskStatus = "overdue" | "today" | "upcoming" | "done";

type TaskWithStatus = {
  id: string;
  name: string;
  frequency: string | null;
  nextDue: Date | null;
  completedAt: Date | null;
  status: TaskStatus;
};

function getTaskStatus(task: { completedAt: Date | null; nextDue: string | null }): TaskStatus {
  if (task.completedAt) return "done";
  if (!task.nextDue) return "upcoming";
  const dueDate = new Date(task.nextDue);
  if (isToday(dueDate)) return "today";
  if (isPast(dueDate)) return "overdue";
  return "upcoming";
}

export default async function TasksPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return null;
  }

  const userHomes = await db
    .select()
    .from(homes)
    .where(eq(homes.userId, session.user.id))
    .orderBy(homes.createdAt);

  if (userHomes.length === 0) {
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
        <h2 className="font-[family-name:var(--font-dm-serif-display)] text-xl text-charcoal mb-1">
          No tasks yet
        </h2>
        <p className="text-warm-gray text-sm max-w-[280px]">
          Maintenance tasks for this home will appear here.
        </p>
      </div>
    );
  }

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

  const tasksWithStatus: TaskWithStatus[] = allTasks.map((task) => ({
    id: task.id,
    name: task.name,
    frequency: task.frequency,
    nextDue: task.nextDue ? new Date(task.nextDue) : null,
    completedAt: task.completedAt,
    status: getTaskStatus(task),
  }));

  const overdue = tasksWithStatus.filter((t) => t.status === "overdue");
  const dueToday = tasksWithStatus.filter((t) => t.status === "today");
  const upcoming = tasksWithStatus.filter((t) => t.status === "upcoming");
  const done = tasksWithStatus.filter((t) => t.status === "done");

  const totalTasks = allTasks.length;

  if (totalTasks === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6">
        <div className="w-12 h-12 rounded-2xl bg-sage-light flex items-center justify-center mb-4 animate-[fadeSlideUp_0.6s_ease-out_forwards]">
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
        <h2 className="font-[family-name:var(--font-dm-serif-display)] text-xl text-charcoal mb-1">
          No tasks yet
        </h2>
        <p className="text-warm-gray text-sm max-w-[280px]">
          Maintenance tasks for this home will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="p-8 pb-12">
      <div className="flex items-center justify-between mb-8 animate-[fadeSlideUp_0.6s_ease-out_0.3s_both]">
        <h1 className="font-[family-name:var(--font-dm-serif-display)] text-[1.75rem] text-charcoal">
          Tasks
        </h1>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-9">
        <div className="stat-card bg-white rounded-[20px] p-6 shadow-[0_4px_24px_rgba(0,0,0,0.04)] flex items-center gap-4 transition-all duration-250 hover:shadow-[0_8px_32px_rgba(0,0,0,0.07)] hover:-translate-y-0.5 animate-[fadeSlideUp_0.6s_ease-out_0.35s_both]">
          <div className="w-12 h-12 rounded-[14px] bg-terracotta-light flex items-center justify-center flex-shrink-0">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-terracotta">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="font-[family-name:var(--font-dm-serif-display)] text-[1.75rem] leading-none text-charcoal">
              {overdue.length}
            </span>
            <span className="text-[0.78rem] text-warm-gray font-medium mt-1">
              Overdue
            </span>
          </div>
        </div>

        <div className="stat-card bg-white rounded-[20px] p-6 shadow-[0_4px_24px_rgba(0,0,0,0.04)] flex items-center gap-4 transition-all duration-250 hover:shadow-[0_8px_32px_rgba(0,0,0,0.07)] hover:-translate-y-0.5 animate-[fadeSlideUp_0.6s_ease-out_0.45s_both]">
          <div className="w-12 h-12 rounded-[14px] bg-sage-light flex items-center justify-center flex-shrink-0">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-sage-deep">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="font-[family-name:var(--font-dm-serif-display)] text-[1.75rem] leading-none text-charcoal">
              {dueToday.length}
            </span>
            <span className="text-[0.78rem] text-warm-gray font-medium mt-1">
              Due Today
            </span>
          </div>
        </div>

        <div className="stat-card bg-white rounded-[20px] p-6 shadow-[0_4px_24px_rgba(0,0,0,0.04)] flex items-center gap-4 transition-all duration-250 hover:shadow-[0_8px_32px_rgba(0,0,0,0.07)] hover:-translate-y-0.5 animate-[fadeSlideUp_0.6s_ease-out_0.55s_both]">
          <div className="w-12 h-12 rounded-[14px] bg-cream-dark flex items-center justify-center flex-shrink-0">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-warm-gray">
              <path d="M9 11l3 3L22 4"/>
              <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="font-[family-name:var(--font-dm-serif-display)] text-[1.75rem] leading-none text-charcoal">
              {totalTasks}
            </span>
            <span className="text-[0.78rem] text-warm-gray font-medium mt-1">
              Total Tasks
            </span>
          </div>
        </div>
      </div>

      {overdue.length > 0 && (
        <section className="mb-8 animate-[fadeSlideUp_0.6s_ease-out_0.55s_both]">
          <div className="flex items-center gap-[0.6rem] mb-4">
            <div className="w-2 h-2 rounded-full bg-terracotta flex-shrink-0" />
            <h2 className="font-[family-name:var(--font-dm-serif-display)] text-[1.15rem] text-charcoal">
              Overdue
            </h2>
            <span className="text-[0.72rem] font-semibold text-warm-gray-light bg-cream-dark px-[0.6rem] py-[0.2rem] rounded-full">
              {overdue.length} {overdue.length === 1 ? "task" : "tasks"}
            </span>
          </div>
          <div className="flex flex-col gap-3">
            {overdue.map((task) => (
              <TaskCard key={task.id} {...task} />
            ))}
          </div>
        </section>
      )}

      {dueToday.length > 0 && (
        <section className="mb-8 animate-[fadeSlideUp_0.6s_ease-out_0.65s_both]">
          <div className="flex items-center gap-[0.6rem] mb-4">
            <div className="w-2 h-2 rounded-full bg-sage flex-shrink-0" />
            <h2 className="font-[family-name:var(--font-dm-serif-display)] text-[1.15rem] text-charcoal">
              Due Today
            </h2>
            <span className="text-[0.72rem] font-semibold text-warm-gray-light bg-cream-dark px-[0.6rem] py-[0.2rem] rounded-full">
              {dueToday.length} {dueToday.length === 1 ? "task" : "tasks"}
            </span>
          </div>
          <div className="flex flex-col gap-3">
            {dueToday.map((task) => (
              <TaskCard key={task.id} {...task} />
            ))}
          </div>
        </section>
      )}

      {upcoming.length > 0 && (
        <section className="mb-8 animate-[fadeSlideUp_0.6s_ease-out_0.75s_both]">
          <div className="flex items-center gap-[0.6rem] mb-4">
            <div className="w-2 h-2 rounded-full bg-warm-gray-light flex-shrink-0" />
            <h2 className="font-[family-name:var(--font-dm-serif-display)] text-[1.15rem] text-charcoal">
              Upcoming
            </h2>
            <span className="text-[0.72rem] font-semibold text-warm-gray-light bg-cream-dark px-[0.6rem] py-[0.2rem] rounded-full">
              {upcoming.length} {upcoming.length === 1 ? "task" : "tasks"}
            </span>
          </div>
          <div className="flex flex-col gap-3">
            {upcoming.map((task) => (
              <TaskCard key={task.id} {...task} />
            ))}
          </div>
        </section>
      )}

      {done.length > 0 && (
        <section className="mb-8 animate-[fadeSlideUp_0.6s_ease-out_0.85s_both]">
          <div className="flex items-center gap-[0.6rem] mb-4">
            <div className="w-2 h-2 rounded-full bg-sage flex-shrink-0" />
            <h2 className="font-[family-name:var(--font-dm-serif-display)] text-[1.15rem] text-charcoal">
              Done
            </h2>
            <span className="text-[0.72rem] font-semibold text-warm-gray-light bg-cream-dark px-[0.6rem] py-[0.2rem] rounded-full">
              {done.length} {done.length === 1 ? "task" : "tasks"}
            </span>
          </div>
          <div className="flex flex-col gap-3">
            {done.map((task) => (
              <TaskCard key={task.id} {...task} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
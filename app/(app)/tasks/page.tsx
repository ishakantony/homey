import { getTasks } from "@/lib/actions/tasks";
import { TaskCard, TaskStatus } from "@/components/tasks/task-card";
import { isPast, isToday, isFuture } from "date-fns";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import React from "react";

// Client component for add task button with modal
function AddTaskButton() {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="bg-sage text-white rounded-[14px] py-3 px-4 font-semibold text-sm hover:bg-sage-deep transition-colors"
      >
        Add Task
      </button>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-lg max-w-md w-full p-6">
            <h2 className="text-2xl font-serif text-charcoal mb-6">Create Task</h2>
            <p className="text-warm-gray text-sm mb-4">Task form modal implementation pending</p>
            <button
              onClick={() => setIsOpen(false)}
              className="w-full border-2 border-sage text-sage rounded-[14px] py-3 px-4 font-semibold text-sm hover:bg-sage-light transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default async function TasksPage() {
  // Fetch active home from cookie
  const cookieStore = await cookies();
  const homeId = cookieStore.get("homey_active_home")?.value;

  // Redirect to home selector if no active home (shouldn't happen due to layout guard)
  if (!homeId) {
    redirect("/homes");
  }

  const tasks = await getTasks(homeId);

  // Calculate status for each task
  const tasksWithStatus = tasks.map((task) => {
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

    return { ...task, status };
  });

  // Organize into sections
  const overdueTasks = tasksWithStatus.filter((t) => t.status === "overdue");
  const dueTodayTasks = tasksWithStatus.filter((t) => t.status === "due_today");
  const upcomingTasks = tasksWithStatus.filter((t) => t.status === "upcoming");
  const doneTasks = tasksWithStatus
    .filter((t) => t.status === "done")
    .sort((a, b) => {
      const aDate = a.completedAt ? new Date(a.completedAt).getTime() : 0;
      const bDate = b.completedAt ? new Date(b.completedAt).getTime() : 0;
      return bDate - aDate;
    })
    .slice(0, 10); // Limit to last 10 completed tasks

  return (
    <div className="max-w-5xl mx-auto px-8 py-12">
      {/* Header */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-4xl font-serif text-charcoal mb-2">Tasks</h1>
          <p className="text-warm-gray text-sm">
            Manage your home maintenance tasks
          </p>
        </div>
        <AddTaskButton />
      </div>

      {/* Stats row */}
      <div className="flex gap-6 mb-8">
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold text-terracotta">
            {overdueTasks.length}
          </span>
          <span className="text-warm-gray text-sm">overdue</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold text-sage">
            {dueTodayTasks.length}
          </span>
          <span className="text-warm-gray text-sm">due today</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold text-warm-gray">
            {upcomingTasks.length}
          </span>
          <span className="text-warm-gray text-sm">upcoming</span>
        </div>
      </div>

      {/* Overdue section */}
      <section className="mb-10">
        <h2 className="text-2xl font-serif text-charcoal mb-6">
          Overdue
        </h2>
        {overdueTasks.length === 0 ? (
          <p className="text-warm-gray text-sm">No overdue tasks - great job!</p>
        ) : (
          <div className="space-y-4">
            {overdueTasks.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        )}
      </section>

      {/* Due today section */}
      <section className="mb-10">
        <h2 className="text-2xl font-serif text-charcoal mb-6">
          Due Today
        </h2>
        {dueTodayTasks.length === 0 ? (
          <p className="text-warm-gray text-sm">No tasks due today</p>
        ) : (
          <div className="space-y-4">
            {dueTodayTasks.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        )}
      </section>

      {/* Upcoming section */}
      <section className="mb-10">
        <h2 className="text-2xl font-serif text-charcoal mb-6">
          Upcoming
        </h2>
        {upcomingTasks.length === 0 ? (
          <p className="text-warm-gray text-sm">All caught up!</p>
        ) : (
          <div className="space-y-4">
            {upcomingTasks.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        )}
      </section>

      {/* Done section */}
      {doneTasks.length > 0 && (
        <section>
          <h2 className="text-2xl font-serif text-charcoal mb-6">
            Done
          </h2>
          <div className="space-y-4">
            {doneTasks.map((task) => (
              <TaskCard key={task.id} task={task} showDoneButton={false} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

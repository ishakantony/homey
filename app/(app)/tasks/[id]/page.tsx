"use client";

import { useState, useEffect } from "react";
import { getTask, deleteTask, markTaskDone } from "@/lib/actions/tasks";
import { TaskForm } from "@/components/forms/task-form";
import { ServiceRecordForm } from "@/components/forms/service-record-form";
import { format, formatDistanceToNow, isPast, isToday, isFuture } from "date-fns";
import { cookies } from "next/headers";

export default function TaskDetail({
  params,
}: {
  params: { id: string };
}) {
  const [task, setTask] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isMarkDoneModalOpen, setIsMarkDoneModalOpen] = useState(false);
  const [includeServiceRecord, setIncludeServiceRecord] = useState(false);

  // Fetch task on mount
  useEffect(() => {
    async function fetchTask() {
      try {
        setLoading(true);
        const fetchedTask = await getTask(params.id);
        if (!fetchedTask) {
          window.location.href = "/tasks";
          return;
        }
        setTask(fetchedTask);
      } catch (error) {
        console.error("Failed to fetch task:", error);
        window.location.href = "/tasks";
      } finally {
        setLoading(false);
      }
    }
    fetchTask();
  }, [params.id]);

  if (loading || !task) {
    return (
      <div className="max-w-3xl mx-auto px-8 py-12">
        <p className="text-warm-gray text-sm">Loading...</p>
      </div>
    );
  }

  // Calculate status
  let status = "upcoming";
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

  // Status badge colors
  const statusColors: Record<string, { bg: string; text: string }> = {
    overdue: { bg: "bg-terracotta-light", text: "text-terracotta" },
    due_today: { bg: "bg-sage-light", text: "text-sage-deep" },
    upcoming: { bg: "bg-cream-dark", text: "text-warm-gray" },
    done: { bg: "bg-sage-light", text: "text-sage-deep" },
  };

  const statusLabels: Record<string, string> = {
    overdue: "Overdue",
    due_today: "Due Today",
    upcoming: "Upcoming",
    done: "Done",
  };

  // Frequency label
  const frequencyLabel = task.recurrenceRule
    ? task.recurrenceRule.replace("FREQ=", "").replace(";INTERVAL=1", "")
        .replace("INTERVAL=1;", "")
    : "One-time";

  // Due date text
  let dueDateText = "";
  if (status === "done") {
    dueDateText = `Completed on ${format(completedAt!, "MMM DD, YYYY")}`;
  } else if (nextDue) {
    dueDateText = `Due on ${format(nextDue, "MMM DD, YYYY")}`;
  } else {
    dueDateText = "No due date";
  }

  return (
    <div className="max-w-3xl mx-auto px-8 py-12">
      {/* Back link */}
      <a
        href="/tasks"
        className="inline-flex items-center text-sage hover:underline text-sm mb-6"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="mr-2"
        >
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="12 19 5 12 12 5" />
        </svg>
        Back to Tasks
      </a>

      {/* Task info card */}
      <div className="bg-white shadow-sm rounded-lg p-8 mb-6">
        <div className="flex justify-between items-start mb-4">
          <h1 className="text-4xl font-serif text-charcoal mb-2 flex-1">
            {task.name}
          </h1>
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold ${
              statusColors[status].bg
            } ${statusColors[status].text}`}
          >
            {statusLabels[status]}
          </span>
        </div>

        {/* Due date */}
        <p className="text-warm-gray text-lg mb-4">{dueDateText}</p>

        {/* Frequency pill */}
        <div className="inline-flex items-center px-3 py-1 bg-cream-dark rounded-full text-xs font-medium text-warm-gray mb-4">
          {frequencyLabel}
        </div>

        {/* Contractor link */}
        {task.contractorId && (
          <div className="mb-6">
            <a
              href={`/contractors/${task.contractorId}`}
              className="text-sage hover:underline"
            >
              View contractor
            </a>
          </div>
        )}

        {/* Description */}
        {task.description && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-charcoal mb-2">
              Description
            </h3>
            <p className="text-charcoal text-base">{task.description}</p>
          </div>
        )}

        {/* Mark done button */}
        {status !== "done" && (
          <button
            onClick={() => setIsMarkDoneModalOpen(true)}
            className="w-full border-2 border-sage text-sage rounded-[14px] py-3 px-4 font-semibold text-sm hover:bg-sage hover:text-white transition-colors"
          >
            Mark as Done
          </button>
        )}
      </div>

      {/* Reminders section */}
      <div className="bg-white shadow-sm rounded-lg p-6 mb-6">
        <h2 className="text-xl font-serif text-charcoal mb-4">
          Reminders
        </h2>
        <p className="text-warm-gray text-sm">
          Reminders configuration to be displayed here
        </p>
      </div>

      {/* History section */}
      <div className="bg-white shadow-sm rounded-lg p-6">
        <h2 className="text-xl font-serif text-charcoal mb-4">
          History
        </h2>
        {completedAt ? (
          <div className="text-warm-gray text-sm">
            Last completed: {format(completedAt, "MMM DD, YYYY at h:mm a")}
          </div>
        ) : (
          <p className="text-warm-gray text-sm">
            No completion history yet
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3 mt-6">
        <button
          onClick={() => setIsEditModalOpen(true)}
          className="flex-1 bg-sage text-white rounded-[14px] py-3 px-4 font-semibold text-sm hover:bg-sage-deep transition-colors"
        >
          Edit Task
        </button>
        <button
          onClick={() => setIsDeleteConfirmOpen(true)}
          className="flex-1 border-2 border-terracotta text-terracotta rounded-[14px] py-3 px-4 font-semibold text-sm hover:bg-terracotta-light transition-colors"
        >
          Delete Task
        </button>
      </div>

      {/* Edit Modal */}
      {isEditModalOpen && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setIsEditModalOpen(false)}
        >
          <div
            className="bg-cream border border-sage p-6 rounded-lg max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-serif text-charcoal mb-6">Edit Task</h2>
            <TaskForm
              taskId={task.id}
              homeId={task.homeId || ""}
              onSuccess={() => {
                setIsEditModalOpen(false);
                window.location.href = "/tasks";
              }}
            />
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteConfirmOpen && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setIsDeleteConfirmOpen(false)}
        >
          <div
            className="bg-white border border-sage p-6 rounded-lg max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-serif text-charcoal mb-6">Delete Task?</h2>
            <p className="text-warm-gray mb-6">This action cannot be undone.</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setIsDeleteConfirmOpen(false)}
                className="px-4 py-2 border border-sage text-sage rounded hover:bg-sage-light transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  await deleteTask(task.id);
                  window.location.href = "/tasks";
                }}
                className="px-4 py-2 bg-terracotta text-white rounded hover:bg-terracotta-dark transition-colors"
              >
                Delete
              </button>
            </div>
           </div>
         </div>
       )}

      {/* Mark Done Modal */}
      {isMarkDoneModalOpen && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setIsMarkDoneModalOpen(false)}
        >
          <div
            className="bg-cream border border-sage p-6 rounded-lg max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-serif text-charcoal mb-6">Mark Task as Done</h2>

            <div className="mb-6">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeServiceRecord}
                  onChange={(e) => setIncludeServiceRecord(e.target.checked)}
                  className="w-5 h-5 rounded border-sage text-sage focus:ring-sage"
                />
                <span className="text-warm-gray">Create a service record for this task?</span>
              </label>
            </div>

            {includeServiceRecord && (
              <div className="mb-6">
                <p className="text-warm-gray text-sm mb-4">
                  Fill in the details below, then click "Create record" to mark the task as done.
                </p>
                <ServiceRecordForm
                  homeId={task.homeId || ""}
                  prefillTaskId={task.id}
                  onSuccess={() => {
                    // After service record is created, mark task as done
                    markTaskDone(task.id);
                    window.location.href = '/tasks';
                  }}
                />
              </div>
            )}

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setIsMarkDoneModalOpen(false)}
                className="px-4 py-2 border border-sage text-sage rounded hover:bg-sage-light transition-colors"
              >
                Cancel
              </button>
              {!includeServiceRecord && (
                <button
                  onClick={async () => {
                    await markTaskDone(task.id);
                    window.location.href = '/tasks';
                  }}
                  className="px-4 py-2 bg-sage text-white rounded hover:bg-sage-dark transition-colors"
                >
                  Mark Done
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

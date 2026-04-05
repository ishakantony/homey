"use client";

import { useTransition } from "react";
import { markTaskDone, revertTask } from "@/lib/actions/tasks";

interface TaskActionButtonProps {
  taskId: string;
  isDone: boolean;
}

export function TaskActionButton({ taskId, isDone }: TaskActionButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handleAction = () => {
    startTransition(async () => {
      if (isDone) {
        await revertTask(taskId);
      } else {
        await markTaskDone(taskId);
      }
    });
  };

  if (isDone) {
    return (
      <button
        onClick={handleAction}
        disabled={isPending}
        className="inline-flex items-center gap-[0.35rem] px-4 py-[0.45rem] rounded-full border-[1.5px] border-cream-dark bg-cream font-sans text-[0.76rem] font-semibold text-warm-gray cursor-pointer transition-all duration-200 whitespace-nowrap hover:border-sage hover:text-sage-deep hover:bg-sage-light disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 7v6" />
          <path d="M21 13v6" />
          <path d="M3 13h18" />
          <path d="M7 17l-4-4 4-4" />
        </svg>
        {isPending ? "Reverting..." : "Revert"}
      </button>
    );
  }

  return (
    <button
      onClick={handleAction}
      disabled={isPending}
      className="inline-flex items-center gap-[0.35rem] px-4 py-[0.45rem] rounded-full border-[1.5px] border-cream-dark bg-cream font-sans text-[0.76rem] font-semibold text-warm-gray cursor-pointer transition-all duration-200 whitespace-nowrap hover:border-sage hover:text-sage-deep hover:bg-sage-light disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="20 6 9 17 4 12" />
      </svg>
      {isPending ? "Marking..." : "Mark done"}
    </button>
  );
}

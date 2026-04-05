"use client";

import { useTransition } from "react";
import { markTaskDone, revertTask } from "@/lib/actions/tasks";

interface TaskActionButtonProps {
  taskId: string;
  isDone: boolean;
}

export function TaskActionButton({ taskId, isDone }: TaskActionButtonProps) {
  const [isPending, startTransition] = useTransition();

  function handleAction() {
    startTransition(async () => {
      if (isDone) {
        await revertTask(taskId);
      } else {
        await markTaskDone(taskId);
      }
    });
  }

  return (
    <button
      onClick={handleAction}
      disabled={isPending}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "0.35rem",
        padding: "0.45rem 1rem",
        borderRadius: "100px",
        border: "1.5px solid var(--cream-dark)",
        background: "var(--cream)",
        fontFamily: "var(--font-plus-jakarta-sans), sans-serif",
        fontSize: "0.76rem",
        fontWeight: 600,
        color: "var(--warm-gray)",
        cursor: isPending ? "not-allowed" : "pointer",
        transition: "all 0.2s",
        whiteSpace: "nowrap",
        opacity: isPending ? 0.6 : 1,
      }}
      onMouseEnter={(e) => {
        if (!isPending) {
          const btn = e.currentTarget;
          btn.style.borderColor = "var(--sage)";
          btn.style.color = "var(--sage-deep)";
          btn.style.background = "var(--sage-light)";
        }
      }}
      onMouseLeave={(e) => {
        const btn = e.currentTarget;
        btn.style.borderColor = "var(--cream-dark)";
        btn.style.color = "var(--warm-gray)";
        btn.style.background = "var(--cream)";
      }}
    >
      {isDone ? (
        <>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          Revert
        </>
      ) : (
        <>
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
          Mark done
        </>
      )}
    </button>
  );
}

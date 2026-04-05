"use client";

import { useTransition } from "react";
import { markTaskDone, revertTask } from "@/lib/actions/tasks";

export function TaskActionButton({
  taskId,
  action,
}: {
  taskId: string;
  action: "done" | "revert";
}) {
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      if (action === "done") {
        await markTaskDone(taskId);
      } else {
        await revertTask(taskId);
      }
    });
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className="inline-flex items-center gap-[0.35rem] px-4 py-[0.45rem] rounded-full border-[1.5px] border-cream-dark bg-cream font-[family-name:var(--font-plus-jakarta-sans)] text-[0.76rem] font-semibold text-warm-gray cursor-pointer transition-all duration-200 whitespace-nowrap hover:border-sage hover:text-sage-deep hover:bg-sage-light disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {action === "done" ? (
        <>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
          {isPending ? "Saving…" : "Mark Done"}
        </>
      ) : (
        <>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" /></svg>
          {isPending ? "Saving…" : "Revert"}
        </>
      )}
    </button>
  );
}

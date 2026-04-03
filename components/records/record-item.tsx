"use client";

import { format } from "date-fns";

interface Record {
  id: string;
  date: Date | string;
  cost?: string | null;
  notes?: string | null;
  taskId?: string | null;
  contractorId?: string | null;
}

interface RecordItemProps {
  record: Record;
  onClick?: () => void;
}

export function RecordItem({ record, onClick }: RecordItemProps) {
  // Format date
  const recordDate = typeof record.date === "string"
    ? new Date(record.date)
    : record.date;

  return (
    <div
      onClick={onClick}
      className="bg-white shadow-sm rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer flex items-center gap-4 border-b border-cream-dark last:border-b-0"
    >
      {/* Date on left */}
      <div className="flex-shrink-0 w-20">
        <div className="text-sage font-semibold text-xl">
          {format(recordDate, "MMM")}
        </div>
        <div className="text-warm-gray text-sm">
          {format(recordDate, "yyyy")}
        </div>
      </div>

      {/* Details in middle */}
      <div className="flex-1 min-w-0">
        {/* Task */}
        {record.taskId ? (
          <a
            href={`/tasks/${record.taskId}`}
            onClick={(e) => e.stopPropagation()}
            className="text-charcoal font-medium hover:text-sage transition-colors block"
          >
            View linked task
          </a>
        ) : (
          <span className="text-warm-gray-light text-sm italic">
            No task linked
          </span>
        )}

        {/* Contractor */}
        {record.contractorId ? (
          <a
            href={`/contractors/${record.contractorId}`}
            onClick={(e) => e.stopPropagation()}
            className="text-warm-gray text-sm hover:text-sage transition-colors block"
          >
            View linked contractor
          </a>
        ) : (
          <span className="text-warm-gray-light text-sm italic">
            No contractor linked
          </span>
        )}

        {/* Notes */}
        {record.notes && (
          <p className="text-warm-gray text-sm line-clamp-2 mt-1">
            {record.notes}
          </p>
        )}
      </div>

      {/* Cost on right */}
      {record.cost && (
        <div className="flex-shrink-0 w-24 text-right">
          <span className="text-charcoal font-semibold">
            {record.cost}
          </span>
        </div>
      )}
    </div>
  );
}

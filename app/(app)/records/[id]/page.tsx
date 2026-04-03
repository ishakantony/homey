import { getServiceRecord } from "@/lib/actions/serviceRecords";
import { redirect } from "next/navigation";
import { format } from "date-fns";

export default async function RecordDetail({
  params,
}: {
  params: { id: string };
}) {
  const record = await getServiceRecord(params.id);

  if (!record) {
    redirect("/records");
  }

  // Format date
  const recordDate = typeof record.date === "string"
    ? new Date(record.date)
    : record.date;
  const dateFormatted = format(recordDate, "MMM DD, YYYY");

  return (
    <div className="max-w-3xl mx-auto px-8 py-12">
      {/* Back link */}
      <a
        href="/records"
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
        Back to Records
      </a>

      {/* Record info card */}
      <div className="bg-white shadow-sm rounded-lg p-8 mb-6">
        <h1 className="text-4xl font-serif text-charcoal mb-6">
          Service Record
        </h1>

        {/* Date */}
        <div className="mb-4">
          <p className="text-sage text-2xl font-semibold">{dateFormatted}</p>
        </div>

        {/* Cost */}
        {record.cost && (
          <div className="mb-6">
            <p className="text-charcoal text-xl font-bold">{record.cost}</p>
          </div>
        )}

        {/* Task */}
        {record.taskId && (
          <div className="mb-4">
            <a
              href={`/tasks/${record.taskId}`}
              className="text-sage hover:underline"
            >
              View linked task
            </a>
          </div>
        )}

        {/* Contractor */}
        {record.contractorId && (
          <div className="mb-4">
            <a
              href={`/contractors/${record.contractorId}`}
              className="text-sage hover:underline"
            >
              View linked contractor
            </a>
          </div>
        )}

        {/* Notes */}
        {record.notes && (
          <div>
            <h3 className="text-sm font-semibold text-charcoal mb-2">
              Notes
            </h3>
            <p className="text-charcoal text-base">{record.notes}</p>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button className="flex-1 bg-sage text-white rounded-[14px] py-3 px-4 font-semibold text-sm hover:bg-sage-deep transition-colors">
          Edit Record
        </button>
        <button className="flex-1 border-2 border-terracotta text-terracotta rounded-[14px] py-3 px-4 font-semibold text-sm hover:bg-terracotta-light transition-colors">
          Delete Record
        </button>
      </div>
    </div>
  );
}

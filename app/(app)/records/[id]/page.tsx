"use client";

import { useState, useEffect } from "react";
import { getServiceRecord, deleteServiceRecord } from "@/lib/actions/serviceRecords";
import { ServiceRecordForm } from "@/components/forms/service-record-form";
import { format } from "date-fns";
import { cookies } from "next/headers";

export default function RecordDetail({
  params,
}: {
  params: { id: string };
}) {
  const [record, setRecord] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  // Fetch record on mount
  useEffect(() => {
    async function fetchRecord() {
      try {
        setLoading(true);
        const fetchedRecord = await getServiceRecord(params.id);
        if (!fetchedRecord) {
          window.location.href = "/records";
          return;
        }
        setRecord(fetchedRecord);
      } catch (error) {
        console.error("Failed to fetch record:", error);
        window.location.href = "/records";
      } finally {
        setLoading(false);
      }
    }
    fetchRecord();
  }, [params.id]);

  if (loading || !record) {
    return (
      <div className="max-w-3xl mx-auto px-8 py-12">
        <p className="text-warm-gray text-sm">Loading...</p>
      </div>
    );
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
        <button
          onClick={() => setIsEditModalOpen(true)}
          className="flex-1 bg-sage text-white rounded-[14px] py-3 px-4 font-semibold text-sm hover:bg-sage-deep transition-colors"
        >
          Edit Record
        </button>
        <button
          onClick={() => setIsDeleteConfirmOpen(true)}
          className="flex-1 border-2 border-terracotta text-terracotta rounded-[14px] py-3 px-4 font-semibold text-sm hover:bg-terracotta-light transition-colors"
        >
          Delete Record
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
            <h2 className="text-2xl font-serif text-charcoal mb-6">Edit Record</h2>
            <ServiceRecordForm
              recordId={record.id}
              homeId={record.homeId || ""}
              prefillTaskId={record.taskId || undefined}
              onSuccess={() => {
                setIsEditModalOpen(false);
                window.location.href = "/records";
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
            <h2 className="text-2xl font-serif text-charcoal mb-6">Delete Record?</h2>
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
                  await deleteServiceRecord(record.id);
                  window.location.href = "/records";
                }}
                className="px-4 py-2 bg-terracotta text-white rounded hover:bg-terracotta-dark transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { getServiceRecords } from "@/lib/actions/serviceRecords";
import { RecordItem } from "@/components/records/record-item";
import { ServiceRecordForm } from "@/components/forms/service-record-form";
import { cookies } from "next/headers";

export default function RecordsPage() {
  const [homeId, setHomeId] = useState<string>("");
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);

  // Fetch homeId from cookies on mount
  useEffect(() => {
    async function fetchHomeId() {
      try {
        const cookieStore = await cookies();
        const activeHomeId = cookieStore.get("homey_active_home")?.value;
        if (!activeHomeId) {
          window.location.href = "/homes";
          return;
        }
        setHomeId(activeHomeId);
      } catch (error) {
        console.error("Failed to fetch homeId:", error);
        window.location.href = "/homes";
      }
    }
    fetchHomeId();
  }, []);

  // Fetch records when homeId changes
  useEffect(() => {
    async function fetchRecords() {
      if (!homeId) return;
      try {
        setLoading(true);
        const fetchedRecords = await getServiceRecords(homeId);
        setRecords(fetchedRecords);
      } catch (error) {
        console.error("Failed to fetch records:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchRecords();
  }, [homeId]);

  // Sort by date descending (newest first) - already sorted by getServiceRecords
  const sortedRecords = [...records].sort((a, b) => {
    const aDate = typeof a.date === "string" ? new Date(a.date) : a.date;
    const bDate = typeof b.date === "string" ? new Date(b.date) : b.date;
    return bDate.getTime() - aDate.getTime();
  });

  // Calculate total cost
  let totalCost = 0;
  sortedRecords.forEach((record) => {
    if (record.cost) {
      // Remove currency symbol and convert to number
      const costNum = parseFloat(record.cost.replace(/[^0-9.-]+/g, ""));
      if (!isNaN(costNum)) {
        totalCost += costNum;
      }
    }
  });

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-8 py-12">
        <p className="text-warm-gray text-sm">Loading...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-8 py-12">
      {/* Header */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-4xl font-serif text-charcoal mb-2">Service Records</h1>
          <p className="text-warm-gray text-sm">
            Track service history for your home
          </p>
        </div>
        <button
          onClick={() => setIsRecordModalOpen(true)}
          className="bg-sage text-white rounded-[14px] py-3 px-4 font-semibold text-sm hover:bg-sage-deep transition-colors"
        >
          Add Record
        </button>
      </div>

      {/* Stats row */}
      <div className="flex gap-6 mb-8">
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold text-charcoal">
            {sortedRecords.length}
          </span>
          <span className="text-warm-gray text-sm">records</span>
        </div>
        {totalCost > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-charcoal">
              ${totalCost.toFixed(2)}
            </span>
            <span className="text-warm-gray text-sm">total</span>
          </div>
        )}
      </div>

      {/* Records list */}
      {sortedRecords.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-warm-gray text-sm max-w-[400px] mx-auto">
            No service records yet. Add your first record to track service history.
          </p>
        </div>
      ) : (
        <div className="space-y-0">
          {sortedRecords.map((record) => (
            <RecordItem
              key={record.id}
              record={record}
              onClick={() => {
                window.location.href = `/records/${record.id}`;
              }}
            />
          ))}
        </div>
      )}

      {/* Record Modal */}
      {isRecordModalOpen && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setIsRecordModalOpen(false)}
        >
          <div
            className="bg-cream border border-sage p-6 rounded-lg max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-serif text-charcoal mb-6">Create Record</h2>
            <ServiceRecordForm
              homeId={homeId}
              onSuccess={() => {
                setIsRecordModalOpen(false);
                window.location.href = "/records"; // Force revalidation
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

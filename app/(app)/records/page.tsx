import { getServiceRecords } from "@/lib/actions/serviceRecords";
import { RecordItem } from "@/components/records/record-item";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import React from "react";

// Client component for add record button with modal
function AddRecordButton() {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="bg-sage text-white rounded-[14px] py-3 px-4 font-semibold text-sm hover:bg-sage-deep transition-colors"
      >
        Add Record
      </button>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-lg max-w-md w-full p-6">
            <h2 className="text-2xl font-serif text-charcoal mb-6">Create Record</h2>
            <p className="text-warm-gray text-sm mb-4">Record form modal implementation pending</p>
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

export default async function RecordsPage() {
  // Fetch active home from cookie
  const cookieStore = await cookies();
  const homeId = cookieStore.get("homey_active_home")?.value;

  // Redirect to home selector if no active home (shouldn't happen due to layout guard)
  if (!homeId) {
    redirect("/homes");
  }

  const records = await getServiceRecords(homeId);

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
        <AddRecordButton />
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
    </div>
  );
}

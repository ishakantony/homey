import { getContractors } from "@/lib/actions/contractors";
import { ContractorCard } from "@/components/contractors/contractor-card";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import React from "react";

// Client component for add contractor button with modal
function AddContractorButton() {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="bg-sage text-white rounded-[14px] py-3 px-4 font-semibold text-sm hover:bg-sage-deep transition-colors"
      >
        Add Contractor
      </button>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-lg max-w-md w-full p-6">
            <h2 className="text-2xl font-serif text-charcoal mb-6">Create Contractor</h2>
            <p className="text-warm-gray text-sm mb-4">Contractor form modal implementation pending</p>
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

export default async function ContractorsPage() {
  // Fetch active home from cookie
  const cookieStore = await cookies();
  const homeId = cookieStore.get("homey_active_home")?.value;

  // Redirect to home selector if no active home (shouldn't happen due to layout guard)
  if (!homeId) {
    redirect("/homes");
  }

  const contractors = await getContractors(homeId);

  // Sort by createdAt descending
  const sortedContractors = [...contractors].sort((a, b) => {
    const aDate = a.createdAt instanceof Date ? a.createdAt.getTime() : new Date(a.createdAt).getTime();
    const bDate = b.createdAt instanceof Date ? b.createdAt.getTime() : new Date(b.createdAt).getTime();
    return bDate - aDate;
  });

  return (
    <div className="max-w-5xl mx-auto px-8 py-12">
      {/* Header */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-4xl font-serif text-charcoal mb-2">Contractors</h1>
          <p className="text-warm-gray text-sm">
            Manage contractors who work on your home
          </p>
        </div>
        <AddContractorButton />
      </div>

      {/* Stats row */}
      <div className="flex gap-6 mb-8">
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold text-charcoal">
            {sortedContractors.length}
          </span>
          <span className="text-warm-gray text-sm">contractors</span>
        </div>
      </div>

      {/* Contractors list */}
      {sortedContractors.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-warm-gray text-sm max-w-[400px] mx-auto">
            No contractors yet. Add your first contractor to get started.
          </p>
        </div>
      ) : (
        // Responsive layout: grid-cols-2 on mobile, grid-cols-1 on desktop per D-13
        <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {sortedContractors.map((contractor) => (
            <ContractorCard
              key={contractor.id}
              contractor={contractor}
              onClick={() => {
                // Navigate to contractor detail
                window.location.href = `/contractors/${contractor.id}`;
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

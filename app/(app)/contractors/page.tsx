"use client";

import { useState, useEffect } from "react";
import { getContractors } from "@/lib/actions/contractors";
import { ContractorCard } from "@/components/contractors/contractor-card";
import { ContractorForm } from "@/components/forms/contractor-form";
import { cookies } from "next/headers";

export default function ContractorsPage() {
  const [homeId, setHomeId] = useState<string>("");
  const [contractors, setContractors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isContractorModalOpen, setIsContractorModalOpen] = useState(false);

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

  // Fetch contractors when homeId changes
  useEffect(() => {
    async function fetchContractors() {
      if (!homeId) return;
      try {
        setLoading(true);
        const fetchedContractors = await getContractors(homeId);
        setContractors(fetchedContractors);
      } catch (error) {
        console.error("Failed to fetch contractors:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchContractors();
  }, [homeId]);

  // Sort by createdAt descending
  const sortedContractors = [...contractors].sort((a, b) => {
    const aDate = a.createdAt instanceof Date ? a.createdAt.getTime() : new Date(a.createdAt).getTime();
    const bDate = b.createdAt instanceof Date ? b.createdAt.getTime() : new Date(b.createdAt).getTime();
    return bDate - aDate;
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
          <h1 className="text-4xl font-serif text-charcoal mb-2">Contractors</h1>
          <p className="text-warm-gray text-sm">
            Manage contractors who work on your home
          </p>
        </div>
        <button
          onClick={() => setIsContractorModalOpen(true)}
          className="bg-sage text-white rounded-[14px] py-3 px-4 font-semibold text-sm hover:bg-sage-deep transition-colors"
        >
          Add Contractor
        </button>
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

      {/* Contractor Modal */}
      {isContractorModalOpen && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setIsContractorModalOpen(false)}
        >
          <div
            className="bg-cream border border-sage p-6 rounded-lg max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-serif text-charcoal mb-6">Create Contractor</h2>
            <ContractorForm
              onSuccess={() => {
                setIsContractorModalOpen(false);
                window.location.href = "/contractors"; // Force revalidation
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

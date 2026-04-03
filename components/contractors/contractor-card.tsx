"use client";

import React from "react";

interface Contractor {
  id: string;
  name: string;
  phone?: string | null;
  email?: string | null;
  trade: string;
  vehicleNumber?: string | null;
  nationalId?: string | null;
  notes?: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

interface ContractorCardProps {
  contractor: Contractor;
  onClick?: () => void;
}

const tradeColors: Record<string, string> = {
  "hvac": "bg-sage-light text-sage-deep",
  "plumbing": "bg-terracotta-light text-terracotta",
  "electrical": "bg-cream-dark text-charcoal",
  "landscaping": "bg-sage text-white",
  "pest-control": "bg-terracotta text-white",
  "cleaning": "bg-sage-light text-sage-deep",
  "painting": "bg-terracotta-light text-terracotta",
  "roofing": "bg-cream-dark text-charcoal",
  "carpentry": "bg-sage text-white",
  "other": "bg-warm-gray-light text-charcoal",
};

export function ContractorCard({ contractor, onClick }: ContractorCardProps) {
  // Get initials (first letter of first name + first letter of last name if available)
  const nameParts = contractor.name.split(" ");
  let initials = contractor.name.charAt(0).toUpperCase();
  if (nameParts.length > 1) {
    initials = `${nameParts[0].charAt(0).toUpperCase()}${nameParts[nameParts.length - 1].charAt(0).toUpperCase()}`;
  }

  const avatarClass = tradeColors[contractor.trade] || tradeColors.other;

  // Trade display name
  const tradeLabels: Record<string, string> = {
    "hvac": "HVAC",
    "plumbing": "Plumbing",
    "electrical": "Electrical",
    "landscaping": "Landscaping",
    "pest-control": "Pest Control",
    "cleaning": "Cleaning",
    "painting": "Painting",
    "roofing": "Roofing",
    "carpentry": "Carpentry",
    "other": "Other",
  };

  const tradeLabel = tradeLabels[contractor.trade] || "Other";

  return (
    <div
      onClick={onClick}
      className="bg-white shadow-sm rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer flex items-center gap-4"
    >
      {/* Avatar with initials */}
      <div
        className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0 ${avatarClass}`}
      >
        {initials}
      </div>

      {/* Contractor info */}
      <div className="flex-1 min-w-0">
        <h3 className="text-charcoal font-semibold text-lg truncate">
          {contractor.name}
        </h3>
        <p className="text-warm-gray text-sm uppercase">
          {tradeLabel}
        </p>

        {/* Phone */}
        {contractor.phone && (
          <a
            href={`tel:${contractor.phone}`}
            onClick={(e) => e.stopPropagation()}
            className="text-sage text-sm hover:underline block"
          >
            {contractor.phone}
          </a>
        )}

        {/* Email */}
        {contractor.email && (
          <a
            href={`mailto:${contractor.email}`}
            onClick={(e) => e.stopPropagation()}
            className="text-sage text-sm hover:underline block"
          >
            {contractor.email}
          </a>
        )}

        {/* Notes */}
        {contractor.notes && (
          <p className="text-warm-gray text-sm line-clamp-2 mt-1">
            {contractor.notes}
          </p>
        )}
      </div>
    </div>
  );
}

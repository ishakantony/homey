"use client";

import { useState } from "react";
import { updateHome } from "@/lib/actions/homes";
import { HomeTypeGrid } from "@/components/homes/HomeTypeGrid";
import { DeleteHomeModal } from "@/components/homes/DeleteHomeModal";
import type { Home } from "@/lib/db/schema";

interface ManageHomesProps {
  homes: Home[];
  activeHomeId: string | undefined;
}

export function ManageHomes({ homes, activeHomeId }: ManageHomesProps) {
  return (
    <div>
      {homes.map((home) => (
        <HomeSettingsCard
          key={home.id}
          home={home}
          isActive={home.id === activeHomeId}
        />
      ))}
    </div>
  );
}

interface HomeSettingsCardProps {
  home: Home;
  isActive: boolean;
}

function HomeSettingsCard({ home, isActive }: HomeSettingsCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  const handleEditSubmit = async (formData: FormData) => {
    const result = await updateHome(home.id, formData);
    if (result?.error) {
      setErrors(result.error);
    }
    // On success, updateHome redirects to /settings — no need to close manually
  };

  const homeTypeLabels: Record<string, string> = {
    house: "House",
    apartment: "Apartment",
    condo: "Condo",
    other: "Other",
  };

  return (
    <div
      className="mb-3"
      style={{
        backgroundColor: "var(--white)",
        borderRadius: "16px",
        padding: "20px",
        border: "1.5px solid var(--cream-dark)",
      }}
    >
      {isEditing ? (
        /* Edit mode */
        <form action={handleEditSubmit}>
          <div className="mb-4">
            <label
              htmlFor={`name-${home.id}`}
              className="block text-sm font-medium text-charcoal mb-1"
            >
              Home name
            </label>
            <input
              id={`name-${home.id}`}
              name="name"
              type="text"
              defaultValue={home.name}
              required
              className="w-full"
              style={{
                padding: "10px 14px",
                border: "1.5px solid var(--cream-dark)",
                borderRadius: "12px",
                fontSize: "14px",
                color: "var(--charcoal)",
                backgroundColor: "var(--cream)",
                outline: "none",
              }}
            />
            {errors.name && (
              <p className="text-red-500 text-xs mt-1">{errors.name[0]}</p>
            )}
          </div>

          <div className="mb-4">
            <label
              htmlFor={`address-${home.id}`}
              className="block text-sm font-medium text-charcoal mb-1"
            >
              Address (optional)
            </label>
            <input
              id={`address-${home.id}`}
              name="address"
              type="text"
              defaultValue={home.address ?? ""}
              className="w-full"
              style={{
                padding: "10px 14px",
                border: "1.5px solid var(--cream-dark)",
                borderRadius: "12px",
                fontSize: "14px",
                color: "var(--charcoal)",
                backgroundColor: "var(--cream)",
                outline: "none",
              }}
            />
            {errors.address && (
              <p className="text-red-500 text-xs mt-1">{errors.address[0]}</p>
            )}
          </div>

          <div className="mb-5">
            <p className="block text-sm font-medium text-charcoal mb-2">
              Home type
            </p>
            <HomeTypeGrid name="type" defaultValue={home.type} />
            {errors.type && (
              <p className="text-red-500 text-xs mt-1">{errors.type[0]}</p>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              style={{
                flex: 1,
                padding: "10px",
                borderRadius: "100px",
                border: "none",
                backgroundColor: "var(--charcoal)",
                color: "var(--cream)",
                fontWeight: 600,
                fontSize: "14px",
                cursor: "pointer",
              }}
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => {
                setIsEditing(false);
                setErrors({});
              }}
              style={{
                flex: 1,
                padding: "10px",
                borderRadius: "100px",
                border: "1.5px solid var(--cream-dark)",
                backgroundColor: "var(--cream)",
                color: "var(--charcoal)",
                fontWeight: 600,
                fontSize: "14px",
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        /* Display mode */
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="font-semibold text-charcoal">{home.name}</span>
              <span
                className="text-xs font-medium px-2 py-0.5 rounded-full"
                style={{
                  backgroundColor: "var(--cream-dark)",
                  color: "var(--warm-gray)",
                }}
              >
                {homeTypeLabels[home.type] ?? home.type}
              </span>
              {isActive && (
                <span
                  className="text-xs font-medium px-2 py-0.5 rounded-full"
                  style={{
                    backgroundColor: "var(--sage-light)",
                    color: "var(--sage-deep)",
                  }}
                >
                  Active
                </span>
              )}
            </div>
            {home.address && (
              <p className="text-sm text-warm-gray truncate">{home.address}</p>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="text-sm font-medium"
              style={{ color: "var(--sage-deep)", background: "none", border: "none", cursor: "pointer" }}
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="text-sm font-medium"
              style={{ color: "#dc2626", background: "none", border: "none", cursor: "pointer" }}
            >
              Delete
            </button>
          </div>
        </div>
      )}

      <DeleteHomeModal
        homeId={home.id}
        homeName={home.name}
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
      />
    </div>
  );
}

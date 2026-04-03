"use client";

import { useState, useTransition } from "react";
import { deleteHome } from "@/lib/actions/homes";

interface DeleteHomeModalProps {
  homeId: string;
  homeName: string;
  isOpen: boolean;
  onClose: () => void;
}

export function DeleteHomeModal({
  homeId,
  homeName,
  isOpen,
  onClose,
}: DeleteHomeModalProps) {
  const [confirmText, setConfirmText] = useState("");
  const [isPending, startTransition] = useTransition();

  if (!isOpen) return null;

  const isConfirmed = confirmText.trim() === homeName;

  const handleDelete = () => {
    startTransition(() => {
      deleteHome(homeId);
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-[420px] mx-4"
        style={{
          backgroundColor: "var(--white)",
          borderRadius: "24px",
          padding: "32px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.12)",
        }}
      >
        <h2
          className="font-[family-name:var(--font-dm-serif-display)] text-charcoal mb-4"
          style={{ fontSize: "1.25rem" }}
        >
          Delete Home
        </h2>

        <p className="text-sm mb-6" style={{ color: "var(--warm-gray)", lineHeight: 1.6 }}>
          This will permanently delete{" "}
          <strong className="text-charcoal">{homeName}</strong> and all
          associated tasks, contractors, and service records. This action cannot
          be undone.
        </p>

        <div className="mb-6">
          <label
            htmlFor="confirm-home-name"
            className="block text-sm font-medium text-charcoal mb-2"
          >
            Type <strong>{homeName}</strong> to confirm
          </label>
          <input
            id="confirm-home-name"
            type="text"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            disabled={isPending}
            placeholder={homeName}
            className="w-full"
            style={{
              padding: "10px 14px",
              border: "1.5px solid var(--cream-dark)",
              borderRadius: "12px",
              fontSize: "14px",
              color: "var(--charcoal)",
              backgroundColor: "var(--cream)",
              outline: "none",
              transition: "border-color 0.2s",
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = "var(--sage)";
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = "var(--cream-dark)";
            }}
          />
        </div>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={handleDelete}
            disabled={!isConfirmed || isPending}
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: "100px",
              border: "none",
              backgroundColor:
                isConfirmed && !isPending ? "#dc2626" : "var(--cream-dark)",
              color: isConfirmed && !isPending ? "white" : "var(--warm-gray)",
              fontWeight: 600,
              fontSize: "14px",
              cursor: isConfirmed && !isPending ? "pointer" : "not-allowed",
              transition: "all 0.2s",
            }}
          >
            {isPending ? "Deleting..." : "Delete Home"}
          </button>

          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: "100px",
              border: "none",
              backgroundColor: "var(--cream)",
              color: "var(--charcoal)",
              fontWeight: 600,
              fontSize: "14px",
              cursor: isPending ? "not-allowed" : "pointer",
              transition: "all 0.2s",
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

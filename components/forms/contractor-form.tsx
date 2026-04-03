"use client";

import { useActionState } from "react";
import { CustomSelect, SelectOption } from "@/components/ui/custom-select";
import { createContractor, updateContractor } from "@/lib/actions/contractors";

type FormState = { error?: Record<string, string[]> } | null;

interface ContractorFormProps {
  contractorId?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

const TRADE_OPTIONS: SelectOption[] = [
  { value: "hvac", label: "HVAC" },
  { value: "plumbing", label: "Plumbing" },
  { value: "electrical", label: "Electrical" },
  { value: "landscaping", label: "Landscaping" },
  { value: "pest-control", label: "Pest Control" },
  { value: "cleaning", label: "Cleaning" },
  { value: "painting", label: "Painting" },
  { value: "roofing", label: "Roofing" },
  { value: "carpentry", label: "Carpentry" },
  { value: "other", label: "Other" },
];

export function ContractorForm({
  contractorId,
  onSuccess,
  onCancel,
}: ContractorFormProps) {
  const isEditing = !!contractorId;

  const action = isEditing ? updateContractor : createContractor;

  async function formAction(prevState: FormState, formData: FormData): Promise<FormState> {
    // Add contractorId for edit mode
    if (isEditing && contractorId) {
      formData.set("contractorId", contractorId);
    }

    const result = await action(prevState, formData);
    if (result && "error" in result) {
      return { error: result.error };
    }

    onSuccess?.();
    return null;
  }

  const [state, formStateAction, isPending] = useActionState<FormState, FormData>(
    formAction,
    null
  );

  return (
    <form action={formStateAction} className="space-y-4">
      {/* Name */}
      <div>
        <label htmlFor="name" className="block text-xs font-semibold text-charcoal mb-2 tracking-wide">
          Name <span className="text-warm-gray font-normal">*</span>
        </label>
        <input
          id="name"
          name="name"
          type="text"
          placeholder="e.g., John Smith Plumbing"
          required
          defaultValue={isEditing ? "" : ""}
          className="w-full bg-cream border border-cream-dark rounded-[14px] px-4 py-3 outline-none text-charcoal text-sm focus:bg-white focus:border-sage focus:ring-3 focus:ring-sage/12 transition-all"
        />
        {state?.error?.name && (
          <p role="alert" className="mt-1 text-xs text-terracotta">
            {state.error.name[0]}
          </p>
        )}
      </div>

      {/* Phone */}
      <div>
        <label htmlFor="phone" className="block text-xs font-semibold text-charcoal mb-2 tracking-wide">
          Phone <span className="text-warm-gray font-normal">(optional)</span>
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          placeholder="e.g., (555) 123-4567"
          defaultValue={isEditing ? "" : ""}
          className="w-full bg-cream border border-cream-dark rounded-[14px] px-4 py-3 outline-none text-charcoal text-sm focus:bg-white focus:border-sage focus:ring-3 focus:ring-sage/12 transition-all"
        />
      </div>

      {/* Email */}
      <div>
        <label htmlFor="email" className="block text-xs font-semibold text-charcoal mb-2 tracking-wide">
          Email <span className="text-warm-gray font-normal">(optional)</span>
        </label>
        <input
          id="email"
          name="email"
          type="email"
          placeholder="e.g., john@example.com"
          defaultValue={isEditing ? "" : ""}
          className="w-full bg-cream border border-cream-dark rounded-[14px] px-4 py-3 outline-none text-charcoal text-sm focus:bg-white focus:border-sage focus:ring-3 focus:ring-sage/12 transition-all"
        />
      </div>

      {/* Trade */}
      <div>
        <label htmlFor="trade" className="block text-xs font-semibold text-charcoal mb-2 tracking-wide">
          Trade <span className="text-warm-gray font-normal">*</span>
        </label>
        <CustomSelect
          name="trade"
          options={TRADE_OPTIONS}
          placeholder="Select trade"
          required
        />
      </div>

      {/* Vehicle Number */}
      <div>
        <label htmlFor="vehicleNumber" className="block text-xs font-semibold text-charcoal mb-2 tracking-wide">
          Vehicle number <span className="text-warm-gray font-normal">(optional)</span>
        </label>
        <input
          id="vehicleNumber"
          name="vehicleNumber"
          type="text"
          placeholder="e.g., ABC 123"
          defaultValue={isEditing ? "" : ""}
          className="w-full bg-cream border border-cream-dark rounded-[14px] px-4 py-3 outline-none text-charcoal text-sm focus:bg-white focus:border-sage focus:ring-3 focus:ring-sage/12 transition-all"
        />
      </div>

      {/* National ID */}
      <div>
        <label htmlFor="nationalId" className="block text-xs font-semibold text-charcoal mb-2 tracking-wide">
          National ID / Passport <span className="text-warm-gray font-normal">(optional)</span>
        </label>
        <input
          id="nationalId"
          name="nationalId"
          type="text"
          placeholder="Enter ID number"
          defaultValue={isEditing ? "" : ""}
          className="w-full bg-cream border border-cream-dark rounded-[14px] px-4 py-3 outline-none text-charcoal text-sm focus:bg-white focus:border-sage focus:ring-3 focus:ring-sage/12 transition-all"
        />
      </div>

      {/* Notes */}
      <div>
        <label htmlFor="notes" className="block text-xs font-semibold text-charcoal mb-2 tracking-wide">
          Notes <span className="text-warm-gray font-normal">(optional)</span>
        </label>
        <textarea
          id="notes"
          name="notes"
          placeholder="Additional notes about this contractor"
          rows={3}
          defaultValue={isEditing ? "" : ""}
          className="w-full bg-cream border border-cream-dark rounded-[14px] px-4 py-3 outline-none text-charcoal text-sm focus:bg-white focus:border-sage focus:ring-3 focus:ring-sage/12 transition-all resize-none"
        />
      </div>

      {/* Buttons */}
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="flex-1 bg-sage text-white rounded-[14px] py-3 px-4 font-semibold text-sm hover:bg-sage-deep transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? "Saving..." : isEditing ? "Update contractor" : "Create contractor"}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 border-2 border-sage text-sage rounded-[14px] py-3 px-4 font-semibold text-sm hover:bg-sage-light transition-colors"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

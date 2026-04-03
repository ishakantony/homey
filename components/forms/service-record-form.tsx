"use client";

import { useState, useEffect } from "react";
import { useActionState } from "react";
import { CustomSelect, SelectOption } from "@/components/ui/custom-select";
import { createServiceRecord, updateServiceRecord } from "@/lib/actions/serviceRecords";
import { getTasks } from "@/lib/actions/tasks";
import { getContractors } from "@/lib/actions/contractors";

type FormState = { error?: Record<string, string[]> } | null;

interface ServiceRecordFormProps {
  recordId?: string;
  homeId?: string;
  prefillTaskId?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function ServiceRecordForm({
  recordId,
  homeId,
  prefillTaskId,
  onSuccess,
  onCancel,
}: ServiceRecordFormProps) {
  const isEditing = !!recordId;
  const [tasks, setTasks] = useState<SelectOption[]>([]);
  const [contractors, setContractors] = useState<SelectOption[]>([]);

  // Fetch tasks and contractors when homeId changes
  useEffect(() => {
    async function fetchOptions() {
      if (homeId) {
        try {
          const [fetchedTasks, fetchedContractors] = await Promise.all([
            getTasks(homeId),
            getContractors(homeId),
          ]);
          setTasks([
            { value: "", label: "No task linked" },
            ...fetchedTasks.map((t) => ({
              value: t.id,
              label: t.name,
            })),
          ]);
          setContractors([
            { value: "", label: "No contractor linked" },
            ...fetchedContractors.map((c) => ({
              value: c.id,
              label: c.name,
            })),
          ]);
        } catch (error) {
          console.error("Failed to fetch tasks/contractors:", error);
          setTasks([{ value: "", label: "No task linked" }]);
          setContractors([{ value: "", label: "No contractor linked" }]);
        }
      }
    }
    fetchOptions();
  }, [homeId]);

  const action = isEditing ? updateServiceRecord : createServiceRecord;

  async function formAction(prevState: FormState, formData: FormData): Promise<FormState> {
    // Add recordId for edit mode
    if (isEditing && recordId) {
      formData.set("recordId", recordId);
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

  // Set default date to today
  const today = new Date().toISOString().split('T')[0];

  return (
    <form action={formStateAction} className="space-y-4">
      {/* Task */}
      <div>
        <label htmlFor="taskId" className="block text-xs font-semibold text-charcoal mb-2 tracking-wide">
          Task <span className="text-warm-gray font-normal">(optional)</span>
        </label>
        <CustomSelect
          name="taskId"
          options={tasks}
          value={prefillTaskId}
          placeholder="Link to a task"
        />
      </div>

      {/* Contractor */}
      <div>
        <label htmlFor="contractorId" className="block text-xs font-semibold text-charcoal mb-2 tracking-wide">
          Contractor <span className="text-warm-gray font-normal">(optional)</span>
        </label>
        <CustomSelect
          name="contractorId"
          options={contractors}
          placeholder="Link to a contractor"
        />
      </div>

      {/* Cost */}
      <div>
        <label htmlFor="cost" className="block text-xs font-semibold text-charcoal mb-2 tracking-wide">
          Cost <span className="text-warm-gray font-normal">(optional)</span>
        </label>
        <input
          id="cost"
          name="cost"
          type="text"
          placeholder="$0.00"
          defaultValue={isEditing ? "" : ""}
          className="w-full bg-cream border border-cream-dark rounded-[14px] px-4 py-3 outline-none text-charcoal text-sm focus:bg-white focus:border-sage focus:ring-3 focus:ring-sage/12 transition-all"
        />
      </div>

      {/* Date */}
      <div>
        <label htmlFor="date" className="block text-xs font-semibold text-charcoal mb-2 tracking-wide">
          Date <span className="text-warm-gray font-normal">*</span>
        </label>
        <input
          id="date"
          name="date"
          type="date"
          required
          defaultValue={isEditing ? "" : today}
          className="w-full bg-cream border border-cream-dark rounded-[14px] px-4 py-3 outline-none text-charcoal text-sm focus:bg-white focus:border-sage focus:ring-3 focus:ring-sage/12 transition-all"
        />
        {state?.error?.date && (
          <p role="alert" className="mt-1 text-xs text-terracotta">
            {state.error.date[0]}
          </p>
        )}
      </div>

      {/* Notes */}
      <div>
        <label htmlFor="notes" className="block text-xs font-semibold text-charcoal mb-2 tracking-wide">
          Notes <span className="text-warm-gray font-normal">(optional)</span>
        </label>
        <textarea
          id="notes"
          name="notes"
          placeholder="Add details about this service"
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
          {isPending ? "Saving..." : isEditing ? "Update record" : "Create record"}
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

"use client";

import { useState, useEffect } from "react";
import { useActionState } from "react";
import { CustomSelect, SelectOption } from "@/components/ui/custom-select";
import { createTask, updateTask } from "@/lib/actions/tasks";
import { getContractors } from "@/lib/actions/contractors";

interface Reminder {
  daysBefore: number;
}

type FormState = { error?: Record<string, string[]> } | null;

interface TaskFormProps {
  taskId?: string;
  homeId?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

const FREQUENCY_OPTIONS: SelectOption[] = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
  { value: "custom", label: "Custom" },
];

const REMINDER_PRESETS: SelectOption[] = [
  { value: "0", label: "On the day" },
  { value: "-1", label: "1 day before" },
  { value: "-3", label: "3 days before" },
  { value: "-7", label: "1 week before" },
  { value: "custom", label: "Custom" },
];

export function TaskForm({ taskId, homeId, onSuccess, onCancel }: TaskFormProps) {
  const isEditing = !!taskId;
  const [contractors, setContractors] = useState<SelectOption[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [customReminderDays, setCustomReminderDays] = useState<Record<number, string>>({});
  const [customFrequencyDays, setCustomFrequencyDays] = useState("");

  // Fetch contractors when homeId changes
  useEffect(() => {
    async function fetchContractors() {
      if (homeId) {
        try {
          const fetchedContractors = await getContractors(homeId);
          setContractors([
            { value: "", label: "No contractor" },
            ...fetchedContractors.map((c) => ({
              value: c.id,
              label: c.name,
            })),
          ]);
        } catch (error) {
          console.error("Failed to fetch contractors:", error);
          setContractors([{ value: "", label: "No contractor" }]);
        }
      }
    }
    fetchContractors();
  }, [homeId]);

  const action = isEditing ? updateTask : createTask;

  async function formAction(prevState: FormState, formData: FormData): Promise<FormState> {
    // Add taskId for edit mode
    if (isEditing && taskId) {
      formData.set("taskId", taskId);
    }

    // Add reminders
    reminders.forEach((reminder, index) => {
      formData.append(`reminders`, reminder.daysBefore.toString());
    });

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

  function addReminder() {
    setReminders([...reminders, { daysBefore: -3 }]);
  }

  function removeReminder(index: number) {
    setReminders(reminders.filter((_, i) => i !== index));
  }

  function updateReminder(index: number, value: string) {
    const newReminders = [...reminders];
    if (value === "custom") {
      // Will be set by custom input
      newReminders[index] = { daysBefore: -3 }; // Default fallback
    } else {
      newReminders[index] = { daysBefore: parseInt(value, 10) };
    }
    setReminders(newReminders);
  }

  function updateCustomReminder(index: number, value: string) {
    setCustomReminderDays({ ...customReminderDays, [index]: value });
    const days = parseInt(value, 10);
    if (!isNaN(days)) {
      const newReminders = [...reminders];
      newReminders[index] = { daysBefore: days };
      setReminders(newReminders);
    }
  }

  return (
    <form action={formStateAction} className="space-y-4">
      {/* Name */}
      <div>
        <label htmlFor="name" className="block text-xs font-semibold text-charcoal mb-2 tracking-wide">
          Task name <span className="text-warm-gray font-normal">*</span>
        </label>
        <input
          id="name"
          name="name"
          type="text"
          placeholder="e.g., Replace HVAC filter"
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

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-xs font-semibold text-charcoal mb-2 tracking-wide">
          Description <span className="text-warm-gray font-normal">(optional)</span>
        </label>
        <textarea
          id="description"
          name="description"
          placeholder="Add details about this task"
          rows={3}
          defaultValue={isEditing ? "" : ""}
          className="w-full bg-cream border border-cream-dark rounded-[14px] px-4 py-3 outline-none text-charcoal text-sm focus:bg-white focus:border-sage focus:ring-3 focus:ring-sage/12 transition-all resize-none"
        />
      </div>

      {/* Frequency */}
      <div>
        <label htmlFor="frequency" className="block text-xs font-semibold text-charcoal mb-2 tracking-wide">
          Frequency <span className="text-warm-gray font-normal">*</span>
        </label>
        <CustomSelect
          name="frequency"
          options={FREQUENCY_OPTIONS}
          placeholder="Select frequency"
          required
        />
      </div>

      {/* Due date */}
      <div>
        <label htmlFor="dueDate" className="block text-xs font-semibold text-charcoal mb-2 tracking-wide">
          Due date <span className="text-warm-gray font-normal">*</span>
        </label>
        <input
          id="dueDate"
          name="dueDate"
          type="date"
          required
          className="w-full bg-cream border border-cream-dark rounded-[14px] px-4 py-3 outline-none text-charcoal text-sm focus:bg-white focus:border-sage focus:ring-3 focus:ring-sage/12 transition-all"
        />
        {state?.error?.dueDate && (
          <p role="alert" className="mt-1 text-xs text-terracotta">
            {state.error.dueDate[0]}
          </p>
        )}
      </div>

      {/* Contractor */}
      <div>
        <label htmlFor="contractorId" className="block text-xs font-semibold text-charcoal mb-2 tracking-wide">
          Contractor <span className="text-warm-gray font-normal">(optional)</span>
        </label>
        <CustomSelect
          name="contractorId"
          options={contractors}
          placeholder="Link a contractor"
        />
      </div>

      {/* Reminders */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-xs font-semibold text-charcoal tracking-wide">
            Reminders <span className="text-warm-gray font-normal">(optional)</span>
          </label>
          <button
            type="button"
            onClick={addReminder}
            className="text-xs font-semibold text-sage hover:text-sage-deep transition-colors"
          >
            + Add reminder
          </button>
        </div>

        {reminders.length === 0 && (
          <p className="text-xs text-warm-gray py-2">No reminders set</p>
        )}

        <div className="space-y-2">
          {reminders.map((reminder, index) => {
            const isCustom = reminder.daysBefore.toString() === "custom" ||
                            !REMINDER_PRESETS.find(p => p.value === reminder.daysBefore.toString());

            return (
              <div key={index} className="flex items-center gap-2">
                <div className="flex-1">
                  <CustomSelect
                    name={`reminder-preset-${index}`}
                    options={REMINDER_PRESETS}
                    value={isCustom ? "custom" : reminder.daysBefore.toString()}
                    onChange={(value) => updateReminder(index, value)}
                    placeholder="When to remind"
                  />
                </div>
                {isCustom && (
                  <input
                    type="number"
                    placeholder="Days"
                    value={customReminderDays[index] || ""}
                    onChange={(e) => updateCustomReminder(index, e.target.value)}
                    className="w-20 bg-cream border border-cream-dark rounded-[14px] px-3 py-3 outline-none text-charcoal text-sm focus:bg-white focus:border-sage focus:ring-3 focus:ring-sage/12 transition-all"
                  />
                )}
                <button
                  type="button"
                  onClick={() => removeReminder(index)}
                  className="text-warm-gray hover:text-terracotta transition-colors p-2"
                  aria-label="Remove reminder"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Buttons */}
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="flex-1 bg-sage text-white rounded-[14px] py-3 px-4 font-semibold text-sm hover:bg-sage-deep transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? "Saving..." : isEditing ? "Update task" : "Create task"}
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

"use client";

import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  name: string;
  options: SelectOption[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export function CustomSelect({
  name,
  options,
  value,
  onChange,
  placeholder = "Select an option",
  required = false,
  disabled = false,
  className,
}: CustomSelectProps) {
  return (
    <select
      name={name}
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
      required={required}
      disabled={disabled}
      className={cn(
        "w-full bg-cream border border-cream-dark rounded-[14px]",
        "px-4 py-3 outline-none",
        "text-charcoal font-sans text-sm",
        "focus:bg-white focus:border-sage focus:ring-3 focus:ring-sage/12",
        "transition-all duration-200",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        disabled && "bg-cream-dark",
        className
      )}
    >
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

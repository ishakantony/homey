"use client";

import { useState } from "react";

type HomeType = "house" | "apartment" | "condo" | "other";

interface HomeTypeOption {
  value: HomeType;
  label: string;
  icon: React.ReactNode;
  bgClass: string;
  colorClass: string;
}

const homeTypeOptions: HomeTypeOption[] = [
  {
    value: "house",
    label: "House",
    bgClass: "bg-terracotta-light",
    colorClass: "text-terracotta",
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    value: "apartment",
    label: "Apartment",
    bgClass: "bg-cream-dark",
    colorClass: "text-warm-gray",
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
        <path d="M9 22v-4h6v4" />
        <line x1="8" y1="6" x2="8" y2="6.01" />
        <line x1="12" y1="6" x2="12" y2="6.01" />
        <line x1="16" y1="6" x2="16" y2="6.01" />
        <line x1="8" y1="10" x2="8" y2="10.01" />
        <line x1="12" y1="10" x2="12" y2="10.01" />
        <line x1="16" y1="10" x2="16" y2="10.01" />
        <line x1="8" y1="14" x2="8" y2="14.01" />
        <line x1="12" y1="14" x2="12" y2="14.01" />
        <line x1="16" y1="14" x2="16" y2="14.01" />
      </svg>
    ),
  },
  {
    value: "condo",
    label: "Condo",
    bgClass: "bg-sage-light",
    colorClass: "text-sage-deep",
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M2 22h20" />
        <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18" />
        <line x1="10" y1="6" x2="10" y2="6.01" />
        <line x1="14" y1="6" x2="14" y2="6.01" />
        <line x1="10" y1="10" x2="10" y2="10.01" />
        <line x1="14" y1="10" x2="14" y2="10.01" />
        <line x1="10" y1="14" x2="10" y2="14.01" />
        <line x1="14" y1="14" x2="14" y2="14.01" />
        <rect x="10" y="18" width="4" height="4" />
      </svg>
    ),
  },
  {
    value: "other",
    label: "Other",
    bgClass: "bg-cream",
    colorClass: "text-warm-gray",
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="1" />
        <circle cx="19" cy="12" r="1" />
        <circle cx="5" cy="12" r="1" />
      </svg>
    ),
  },
];

interface HomeTypeGridProps {
  name: string;
  defaultValue?: HomeType;
}

export function HomeTypeGrid({
  name,
  defaultValue = "house",
}: HomeTypeGridProps) {
  const [selected, setSelected] = useState<HomeType>(defaultValue);

  return (
    <div className="grid grid-cols-4 gap-[0.625rem]" role="radiogroup">
      {homeTypeOptions.map((option) => {
        const isSelected = selected === option.value;
        return (
          <div key={option.value} className="relative">
            <input
              type="radio"
              id={`${name}-${option.value}`}
              name={name}
              value={option.value}
              checked={isSelected}
              onChange={() => setSelected(option.value)}
              style={{
                position: "absolute",
                opacity: 0,
                width: 0,
                height: 0,
              }}
            />
            <label
              htmlFor={`${name}-${option.value}`}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "0.5rem",
                padding: "1rem 0.5rem",
                backgroundColor: isSelected
                  ? "var(--sage-light)"
                  : "var(--cream)",
                border: `1.5px solid ${isSelected ? "var(--sage)" : "var(--cream-dark)"}`,
                borderRadius: "14px",
                cursor: "pointer",
                transition: "all 0.25s",
                userSelect: "none",
                boxShadow: isSelected
                  ? "0 0 0 3px rgba(124, 154, 130, 0.12)"
                  : "none",
              }}
            >
              <span
                className={`flex items-center justify-center ${option.bgClass} ${isSelected ? option.colorClass : "text-warm-gray"}`}
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "10px",
                  transition: "color 0.25s",
                }}
              >
                {option.icon}
              </span>
              <span
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 600,
                  color: isSelected ? "var(--sage-deep)" : "var(--warm-gray)",
                  letterSpacing: "0.01em",
                  transition: "color 0.25s",
                }}
              >
                {option.label}
              </span>
            </label>
          </div>
        );
      })}
    </div>
  );
}

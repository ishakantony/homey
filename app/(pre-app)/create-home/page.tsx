"use client";

import { useActionState } from "react";
import Link from "next/link";
import { HomeTypeGrid } from "@/components/homes/HomeTypeGrid";
import { createHome } from "@/lib/actions/homes";

type FormState = { error?: Record<string, string[]> } | null;

async function createHomeAction(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const result = await createHome(formData);
  if (result && "error" in result) {
    return { error: result.error };
  }
  return null;
}

export default function CreateHomePage() {
  const [state, action, isPending] = useActionState<FormState, FormData>(
    createHomeAction,
    null
  );

  return (
    <>
      {/* Header */}
      <div
        style={{
          textAlign: "center",
          marginBottom: "2.5rem",
          opacity: 0,
          animation: "fadeSlideUp 0.8s 0.2s forwards",
        }}
      >
        <Link
          href="/"
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: "2rem",
            color: "var(--charcoal)",
            textDecoration: "none",
            letterSpacing: "-0.02em",
            display: "inline-block",
            marginBottom: "0.5rem",
          }}
        >
          Home<span style={{ color: "var(--sage)" }}>y</span>
        </Link>
        <p
          style={{
            fontSize: "0.95rem",
            color: "var(--warm-gray)",
            fontWeight: 400,
            lineHeight: 1.5,
          }}
        >
          Your home, beautifully managed.
        </p>
      </div>

      {/* Card */}
      <div
        style={{
          background: "var(--white)",
          borderRadius: "24px",
          padding: "2.5rem",
          boxShadow:
            "0 20px 60px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04)",
          position: "relative",
          overflow: "hidden",
          opacity: 0,
          animation: "fadeSlideUp 0.8s 0.4s forwards",
        }}
      >
        {/* Gradient top border */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "4px",
            background: "linear-gradient(90deg, var(--sage), var(--terracotta))",
          }}
          aria-hidden="true"
        />

        {/* Decorative home icon */}
        <div
          style={{
            width: "52px",
            height: "52px",
            background: "var(--sage-light)",
            borderRadius: "16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 1.25rem",
            color: "var(--sage-deep)",
          }}
          aria-hidden="true"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        </div>

        <h1
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: "1.5rem",
            color: "var(--charcoal)",
            marginBottom: "0.4rem",
          }}
        >
          Create your home
        </h1>
        <p
          style={{
            fontSize: "0.88rem",
            color: "var(--warm-gray)",
            marginBottom: "2rem",
          }}
        >
          Add a home to start tracking maintenance
        </p>

        <form action={action}>
          {/* Home name */}
          <div style={{ marginBottom: "1.25rem" }}>
            <label
              htmlFor="name"
              style={{
                display: "block",
                fontSize: "0.8rem",
                fontWeight: 600,
                color: "var(--charcoal)",
                marginBottom: "0.5rem",
                letterSpacing: "0.01em",
              }}
            >
              Home name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              placeholder="e.g., My Condo at Maple Street"
              required
              style={{
                width: "100%",
                padding: "0.85rem 1.15rem",
                fontFamily: "var(--font-sans)",
                fontSize: "0.9rem",
                color: "var(--charcoal)",
                background: "var(--cream)",
                border: `1.5px solid ${state?.error?.name ? "var(--destructive)" : "var(--cream-dark)"}`,
                borderRadius: "14px",
                outline: "none",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "var(--sage)";
                e.target.style.background = "var(--white)";
                e.target.style.boxShadow = "0 0 0 3px rgba(124, 154, 130, 0.12)";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = state?.error?.name
                  ? "var(--destructive)"
                  : "var(--cream-dark)";
                e.target.style.background = "var(--cream)";
                e.target.style.boxShadow = "none";
              }}
            />
            {state?.error?.name && (
              <p
                role="alert"
                style={{
                  marginTop: "0.4rem",
                  fontSize: "0.8rem",
                  color: "var(--destructive)",
                }}
              >
                {state.error.name[0]}
              </p>
            )}
          </div>

          {/* Address */}
          <div style={{ marginBottom: "1.25rem" }}>
            <label
              htmlFor="address"
              style={{
                display: "block",
                fontSize: "0.8rem",
                fontWeight: 600,
                color: "var(--charcoal)",
                marginBottom: "0.5rem",
                letterSpacing: "0.01em",
              }}
            >
              Address{" "}
              <span style={{ color: "var(--warm-gray)", fontWeight: 400 }}>
                (optional)
              </span>
            </label>
            <input
              id="address"
              name="address"
              type="text"
              placeholder="123 Maple Street, Apt 4B"
              autoComplete="street-address"
              style={{
                width: "100%",
                padding: "0.85rem 1.15rem",
                fontFamily: "var(--font-sans)",
                fontSize: "0.9rem",
                color: "var(--charcoal)",
                background: "var(--cream)",
                border: "1.5px solid var(--cream-dark)",
                borderRadius: "14px",
                outline: "none",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "var(--sage)";
                e.target.style.background = "var(--white)";
                e.target.style.boxShadow = "0 0 0 3px rgba(124, 154, 130, 0.12)";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "var(--cream-dark)";
                e.target.style.background = "var(--cream)";
                e.target.style.boxShadow = "none";
              }}
            />
          </div>

          {/* Home type */}
          <div style={{ marginBottom: "1.75rem" }}>
            <label
              style={{
                display: "block",
                fontSize: "0.8rem",
                fontWeight: 600,
                color: "var(--charcoal)",
                marginBottom: "0.5rem",
                letterSpacing: "0.01em",
              }}
            >
              Home type
            </label>
            <HomeTypeGrid name="type" defaultValue="house" />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isPending}
            style={{
              width: "100%",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              background: isPending ? "var(--warm-gray)" : "var(--charcoal)",
              color: "var(--cream)",
              padding: "0.9rem 2rem",
              borderRadius: "100px",
              fontFamily: "var(--font-sans)",
              fontWeight: 600,
              fontSize: "0.95rem",
              border: "none",
              cursor: isPending ? "not-allowed" : "pointer",
              transition: "all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
              boxShadow: "0 4px 20px rgba(45, 52, 54, 0.15)",
              letterSpacing: "0.01em",
              marginTop: "0.5rem",
            }}
          >
            {isPending ? "Creating..." : "Create home"}
            {!isPending && (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            )}
          </button>
        </form>
      </div>
    </>
  );
}

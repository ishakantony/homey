"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [bannerError, setBannerError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBannerError("");
    setFieldErrors({});
    setIsLoading(true);

    // Client-side validation
    const errors: { email?: string; password?: string } = {};

    if (!email.trim()) {
      errors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Enter a valid email address.";
    }

    if (!password || password.length < 8) {
      errors.password = "Password must be at least 8 characters.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setIsLoading(false);
      return;
    }

    try {
      // Better Auth requires name field — use email prefix as default (D-01)
      const name = email.split("@")[0];
      const result = await authClient.signUp.email({ email, password, name });
      if (result.error) {
        const code = result.error.code ?? "";
        if (
          code.includes("USER_ALREADY_EXISTS") ||
          code.includes("user_already_exists") ||
          result.error.status === 422 ||
          result.error.status === 409
        ) {
          setBannerError(
            "An account with this email already exists. Sign in instead."
          );
        } else {
          setBannerError(
            "An account with this email already exists. Sign in instead."
          );
        }
      } else {
        router.push("/dashboard");
      }
    } catch {
      setBannerError(
        "An account with this email already exists. Sign in instead."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Header */}
      <div
        className="text-center"
        style={{
          marginBottom: "2.5rem",
          opacity: 0,
          animation: "fadeSlideUp 0.8s ease 0.2s forwards",
        }}
      >
        <div
          className="font-serif text-charcoal inline-block"
          style={{
            fontSize: "32px",
            letterSpacing: "-0.02em",
            marginBottom: "0.5rem",
          }}
        >
          Home<span className="text-sage">y</span>
        </div>
        <p className="text-warm-gray" style={{ fontSize: "14px" }}>
          Your home, beautifully managed.
        </p>
      </div>

      {/* Card */}
      <div
        style={{
          background: "var(--white)",
          borderRadius: "24px",
          padding: "40px",
          boxShadow:
            "0 20px 60px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04)",
          position: "relative",
          overflow: "hidden",
          opacity: 0,
          animation: "fadeSlideUp 0.8s ease 0.4s forwards",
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
            background:
              "linear-gradient(to right, var(--sage), var(--terracotta))",
          }}
        />

        {/* Icon badge — shield icon */}
        <div
          style={{
            width: "52px",
            height: "52px",
            backgroundColor: "var(--sage-light)",
            borderRadius: "16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 20px",
          }}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--sage-deep)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
        </div>

        {/* Title */}
        <h1
          className="font-serif text-charcoal"
          style={{ fontSize: "24px", lineHeight: 1.2, marginBottom: "0.4rem" }}
        >
          Create your account
        </h1>
        <p
          className="text-warm-gray"
          style={{ fontSize: "14px", marginBottom: "32px" }}
        >
          Get started — it only takes a minute
        </p>

        {/* Banner error */}
        {bannerError && (
          <div
            role="alert"
            style={{
              backgroundColor: "rgba(192,57,43,0.08)",
              border: "1px solid rgba(192,57,43,0.25)",
              borderRadius: "12px",
              padding: "12px 16px",
              marginBottom: "20px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--destructive)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ flexShrink: 0 }}
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span className="text-destructive" style={{ fontSize: "14px" }}>
              {bannerError}
            </span>
          </div>
        )}

        {/* Form — D-01: email + password only */}
        <form onSubmit={handleSubmit} noValidate>
          {/* Email field */}
          <div style={{ marginBottom: "20px" }}>
            <label
              htmlFor="email"
              className="text-charcoal block font-semibold"
              style={{
                fontSize: "12.8px",
                letterSpacing: "0.01em",
                marginBottom: "8px",
              }}
            >
              Email address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              style={{
                width: "100%",
                padding: "13.6px 18.4px",
                backgroundColor: "var(--cream)",
                border: `1.5px solid ${fieldErrors.email ? "var(--destructive)" : "var(--cream-dark)"}`,
                borderRadius: "14px",
                fontSize: "14px",
                color: "var(--charcoal)",
                outline: "none",
                transition: "border-color 0.3s, box-shadow 0.3s, background 0.3s",
                opacity: isLoading ? 0.6 : 1,
                cursor: isLoading ? "not-allowed" : "auto",
              }}
              onFocus={(e) => {
                if (!fieldErrors.email) {
                  e.target.style.borderColor = "var(--sage)";
                  e.target.style.backgroundColor = "var(--white)";
                  e.target.style.boxShadow =
                    "0 0 0 3px rgba(124, 154, 130, 0.12)";
                }
              }}
              onBlur={(e) => {
                if (!fieldErrors.email) {
                  e.target.style.borderColor = "var(--cream-dark)";
                  e.target.style.backgroundColor = "var(--cream)";
                  e.target.style.boxShadow = "none";
                }
              }}
            />
            {fieldErrors.email && (
              <span
                role="alert"
                className="text-destructive block"
                style={{ fontSize: "12px", marginTop: "4px" }}
              >
                {fieldErrors.email}
              </span>
            )}
          </div>

          {/* Password field */}
          <div style={{ marginBottom: "28px" }}>
            <label
              htmlFor="password"
              className="text-charcoal block font-semibold"
              style={{
                fontSize: "12.8px",
                letterSpacing: "0.01em",
                marginBottom: "8px",
              }}
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
              style={{
                width: "100%",
                padding: "13.6px 18.4px",
                backgroundColor: "var(--cream)",
                border: `1.5px solid ${fieldErrors.password ? "var(--destructive)" : "var(--cream-dark)"}`,
                borderRadius: "14px",
                fontSize: "14px",
                color: "var(--charcoal)",
                outline: "none",
                transition: "border-color 0.3s, box-shadow 0.3s, background 0.3s",
                opacity: isLoading ? 0.6 : 1,
                cursor: isLoading ? "not-allowed" : "auto",
              }}
              onFocus={(e) => {
                if (!fieldErrors.password) {
                  e.target.style.borderColor = "var(--sage)";
                  e.target.style.backgroundColor = "var(--white)";
                  e.target.style.boxShadow =
                    "0 0 0 3px rgba(124, 154, 130, 0.12)";
                }
              }}
              onBlur={(e) => {
                if (!fieldErrors.password) {
                  e.target.style.borderColor = "var(--cream-dark)";
                  e.target.style.backgroundColor = "var(--cream)";
                  e.target.style.boxShadow = "none";
                }
              }}
            />
            {fieldErrors.password && (
              <span
                role="alert"
                className="text-destructive block"
                style={{ fontSize: "12px", marginTop: "4px" }}
              >
                {fieldErrors.password}
              </span>
            )}
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={isLoading}
            aria-disabled={isLoading}
            aria-busy={isLoading}
            style={{
              width: "100%",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              backgroundColor: "var(--charcoal)",
              color: "var(--cream)",
              padding: "14.4px 32px",
              borderRadius: "100px",
              fontWeight: 600,
              fontSize: "14px",
              border: "none",
              cursor: isLoading ? "not-allowed" : "pointer",
              transition: "all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
              boxShadow: "0 4px 20px rgba(45, 52, 54, 0.15)",
              opacity: isLoading ? 0.7 : 1,
              letterSpacing: "0.01em",
            }}
            onMouseEnter={(e) => {
              if (!isLoading) {
                const btn = e.currentTarget;
                btn.style.backgroundColor = "var(--sage-deep)";
                btn.style.transform = "translateY(-2px)";
                btn.style.boxShadow = "0 8px 30px rgba(90, 125, 98, 0.25)";
              }
            }}
            onMouseLeave={(e) => {
              if (!isLoading) {
                const btn = e.currentTarget;
                btn.style.backgroundColor = "var(--charcoal)";
                btn.style.transform = "translateY(0)";
                btn.style.boxShadow = "0 4px 20px rgba(45, 52, 54, 0.15)";
              }
            }}
            onMouseDown={(e) => {
              if (!isLoading) {
                e.currentTarget.style.transform = "translateY(0)";
              }
            }}
          >
            {isLoading ? (
              <>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ animation: "spin 1s linear infinite" }}
                >
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
                Creating account...
              </>
            ) : (
              <>
                Create account
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ transition: "transform 0.3s" }}
                >
                  <path d="M5 12h14" />
                  <path d="M12 5l7 7-7 7" />
                </svg>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Footer */}
      <div
        className="text-center"
        style={{
          marginTop: "32px",
          opacity: 0,
          animation: "fadeSlideUp 0.8s ease 0.6s forwards",
        }}
      >
        <p className="text-warm-gray" style={{ fontSize: "14px" }}>
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-sage-deep font-semibold"
            style={{ textDecoration: "none", transition: "color 0.2s" }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.color = "var(--terracotta)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.color = "var(--sage-deep)")
            }
          >
            Sign in
          </Link>
        </p>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        input::placeholder {
          color: var(--warm-gray-light);
        }
      `}</style>
    </>
  );
}

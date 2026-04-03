"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

interface WelcomeCardProps {
  email: string;
}

export default function WelcomeCard({ email }: WelcomeCardProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleSignOut = async () => {
    setIsLoading(true);
    try {
      await authClient.signOut();
      router.push("/login");
    } catch {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background orbs — decorative */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          width: "500px",
          height: "500px",
          backgroundColor: "var(--sage-light)",
          borderRadius: "50%",
          filter: "blur(80px)",
          opacity: 0.4,
          top: "-150px",
          right: "-100px",
          zIndex: 0,
          pointerEvents: "none",
          animation: "float 20s ease-in-out infinite",
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          width: "400px",
          height: "400px",
          backgroundColor: "var(--terracotta-light)",
          borderRadius: "50%",
          filter: "blur(80px)",
          opacity: 0.4,
          bottom: "-120px",
          left: "-80px",
          zIndex: 0,
          pointerEvents: "none",
          animation: "float 25s ease-in-out infinite reverse",
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          width: "280px",
          height: "280px",
          backgroundColor: "var(--sage-light)",
          borderRadius: "50%",
          filter: "blur(80px)",
          opacity: 0.4,
          top: "50%",
          left: "-120px",
          zIndex: 0,
          pointerEvents: "none",
          animation: "float 18s ease-in-out infinite 3s",
        }}
        className="hidden sm:block"
      />
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          width: "200px",
          height: "200px",
          backgroundColor: "var(--terracotta-light)",
          borderRadius: "50%",
          filter: "blur(80px)",
          opacity: 0.25,
          top: "-60px",
          left: "30%",
          zIndex: 0,
          pointerEvents: "none",
          animation: "float 22s ease-in-out infinite 5s",
        }}
        className="hidden sm:block"
      />

      {/* Container */}
      <div
        style={{ position: "relative", zIndex: 10 }}
        className="w-full max-w-[440px] mx-auto px-6"
      >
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

          {/* Icon badge — house icon */}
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
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>

          {/* Heading */}
          <h1
            className="font-serif text-charcoal text-center"
            style={{ fontSize: "24px", lineHeight: 1.2, marginBottom: "8px" }}
          >
            Welcome to Homey
          </h1>

          {/* Email */}
          <p
            className="text-warm-gray text-center"
            style={{ fontSize: "14px", marginBottom: "32px" }}
          >
            {email}
          </p>

          {/* Sign out button */}
          <button
            type="button"
            onClick={handleSignOut}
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
                Signing out...
              </>
            ) : (
              "Sign out"
            )}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

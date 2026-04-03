export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background orbs — decorative, aria-hidden */}
      {/* Orb one: 500x500 sage-light, top-right */}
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
      {/* Orb two: 400x400 terracotta-light, bottom-left */}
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
      {/* Orb three: 280x280 sage-light, mid-left — hidden on mobile */}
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
      {/* Orb four: 200x200 terracotta-light, top-center — hidden on mobile */}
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

      {/* Main container */}
      <div
        style={{ position: "relative", zIndex: 10 }}
        className="w-full max-w-[440px] mx-auto px-6"
      >
        {children}
      </div>
    </div>
  );
}

import { BackgroundOrbs } from "@/components/ui/BackgroundOrbs";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center overflow-hidden">
      <BackgroundOrbs />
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

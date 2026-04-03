import { BackgroundOrbs } from "@/components/ui/BackgroundOrbs";

export default function PreAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center overflow-hidden">
      <BackgroundOrbs />
      {/* Main container — wider than auth (540px) to accommodate home selector cards */}
      <div
        style={{ position: "relative", zIndex: 10 }}
        className="w-full max-w-[540px] mx-auto px-6 py-8"
      >
        {children}
      </div>
    </div>
  );
}

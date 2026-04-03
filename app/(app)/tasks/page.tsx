export default function TasksPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6">
      {/* Subtle checklist icon — inline SVG, 48x48, sage-light color */}
      <div className="w-12 h-12 rounded-2xl bg-sage-light flex items-center justify-center mb-4">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--sage-deep)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M9 11l3 3L22 4" />
          <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
        </svg>
      </div>
      <h2 className="font-[family-name:var(--font-dm-serif-display)] text-xl text-charcoal mb-1">
        No tasks yet
      </h2>
      <p className="text-warm-gray text-sm max-w-[280px]">
        Maintenance tasks for this home will appear here.
      </p>
    </div>
  );
}

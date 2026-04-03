import { getContractor } from "@/lib/actions/contractors";
import { getServiceRecords } from "@/lib/actions/serviceRecords";
import { redirect } from "next/navigation";
import { format } from "date-fns";

const tradeLabels: Record<string, string> = {
  "hvac": "HVAC",
  "plumbing": "Plumbing",
  "electrical": "Electrical",
  "landscaping": "Landscaping",
  "pest-control": "Pest Control",
  "cleaning": "Cleaning",
  "painting": "Painting",
  "roofing": "Roofing",
  "carpentry": "Carpentry",
  "other": "Other",
};

const tradeColors: Record<string, string> = {
  "hvac": "bg-sage-light text-sage-deep",
  "plumbing": "bg-terracotta-light text-terracotta",
  "electrical": "bg-cream-dark text-charcoal",
  "landscaping": "bg-sage text-white",
  "pest-control": "bg-terracotta text-white",
  "cleaning": "bg-sage-light text-sage-deep",
  "painting": "bg-terracotta-light text-terracotta",
  "roofing": "bg-cream-dark text-charcoal",
  "carpentry": "bg-sage text-white",
  "other": "bg-warm-gray-light text-charcoal",
};

export default async function ContractorDetail({
  params,
}: {
  params: { id: string };
}) {
  const contractor = await getContractor(params.id);

  if (!contractor) {
    redirect("/contractors");
  }

  // Fetch all service records for the home and filter by this contractor
  // For now, we'll use a placeholder homeId
  const homeId = "placeholder-home-id";
  const allRecords = await getServiceRecords(homeId);
  const contractorRecords = allRecords.filter(
    (record) => record.contractorId === params.id
  );

  // Get initials
  const nameParts = contractor.name.split(" ");
  let initials = contractor.name.charAt(0).toUpperCase();
  if (nameParts.length > 1) {
    initials = `${nameParts[0].charAt(0).toUpperCase()}${nameParts[nameParts.length - 1].charAt(0).toUpperCase()}`;
  }

  const avatarClass = tradeColors[contractor.trade] || tradeColors.other;
  const tradeLabel = tradeLabels[contractor.trade] || "Other";

  // Format dates
  const createdAtDate = typeof contractor.createdAt === "string"
    ? new Date(contractor.createdAt)
    : contractor.createdAt;
  const createdAtFormatted = format(createdAtDate, "MMM DD, YYYY");

  return (
    <div className="max-w-3xl mx-auto px-8 py-12">
      {/* Back link */}
      <a
        href="/contractors"
        className="inline-flex items-center text-sage hover:underline text-sm mb-6"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="mr-2"
        >
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="12 19 5 12 12 5" />
        </svg>
        Back to Contractors
      </a>

      {/* Contractor info card */}
      <div className="bg-white shadow-sm rounded-lg p-8 mb-6">
        <div className="flex items-center gap-6 mb-6">
          {/* Avatar */}
          <div
            className={`w-16 h-16 rounded-full flex items-center justify-center font-bold text-2xl ${avatarClass}`}
          >
            {initials}
          </div>

          <div>
            <h1 className="text-4xl font-serif text-charcoal mb-1">
              {contractor.name}
            </h1>
            <p className="text-warm-gray text-lg uppercase">{tradeLabel}</p>
          </div>
        </div>

        {/* Contact info */}
        <div className="space-y-3 mb-6">
          {/* Phone */}
          {contractor.phone && (
            <div className="flex items-center gap-3">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-sage"
              >
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
              </svg>
              <a
                href={`tel:${contractor.phone}`}
                className="text-charcoal hover:text-sage transition-colors"
              >
                {contractor.phone}
              </a>
            </div>
          )}

          {/* Email */}
          {contractor.email && (
            <div className="flex items-center gap-3">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-sage"
              >
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
              <a
                href={`mailto:${contractor.email}`}
                className="text-charcoal hover:text-sage transition-colors"
              >
                {contractor.email}
              </a>
            </div>
          )}

          {/* Vehicle Number */}
          {contractor.vehicleNumber && (
            <div className="flex items-center gap-3">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-warm-gray"
              >
                <rect x="1" y="3" width="15" height="13" />
                <polygon points="16 8 20 8 23 11 23 16" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
              <span className="text-warm-gray text-sm">
                Vehicle: {contractor.vehicleNumber}
              </span>
            </div>
          )}

          {/* National ID */}
          {contractor.nationalId && (
            <div className="flex items-center gap-3">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-warm-gray"
              >
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <line x1="2" y1="10" x2="22" y2="10" />
              </svg>
              <span className="text-warm-gray text-sm">
                ID: {contractor.nationalId}
              </span>
            </div>
          )}

          {/* Added date */}
          <div className="flex items-center gap-3">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-warm-gray"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span className="text-warm-gray text-sm">
              Added on {createdAtFormatted}
            </span>
          </div>
        </div>

        {/* Notes */}
        {contractor.notes && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-charcoal mb-2">
              Notes
            </h3>
            <p className="text-charcoal text-base">{contractor.notes}</p>
          </div>
        )}
      </div>

      {/* Service Records section */}
      <div className="bg-white shadow-sm rounded-lg p-6 mb-6">
        <h2 className="text-2xl font-serif text-charcoal mb-6">
          Service Records
        </h2>
        {contractorRecords.length === 0 ? (
          <p className="text-warm-gray text-sm">
            No service records for this contractor yet.
          </p>
        ) : (
          <div className="space-y-4">
            {contractorRecords.map((record) => {
              const recordDate = typeof record.date === "string"
                ? new Date(record.date)
                : record.date;
              return (
                <div
                  key={record.id}
                  className="flex items-center gap-4 p-4 hover:bg-cream rounded-lg cursor-pointer transition-colors"
                  onClick={() => {
                    window.location.href = `/records/${record.id}`;
                  }}
                >
                  <div className="text-sage font-semibold text-xl">
                    {format(recordDate, "MMM")}
                  </div>
                  <div className="text-warm-gray text-sm">
                    {format(recordDate, "yyyy")}
                  </div>
                  <div className="flex-1">
                    {record.cost && (
                      <span className="text-charcoal font-semibold">
                        {record.cost}
                      </span>
                    )}
                    {record.notes && (
                      <p className="text-warm-gray text-sm line-clamp-1">
                        {record.notes}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button className="flex-1 bg-sage text-white rounded-[14px] py-3 px-4 font-semibold text-sm hover:bg-sage-deep transition-colors">
          Edit Contractor
        </button>
        <button className="flex-1 border-2 border-terracotta text-terracotta rounded-[14px] py-3 px-4 font-semibold text-sm hover:bg-terracotta-light transition-colors">
          Delete Contractor
        </button>
      </div>
    </div>
  );
}

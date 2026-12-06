// Icône et signature officielle Ofika Delivery (« Le Colis Blindé »).
export function OfikaMark({ className = "h-7 w-7 shrink-0" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      aria-hidden="true"
      className={className}
    >
      <rect width="512" height="512" rx="108" fill="#09090B" />
      <polygon points="256,96 396,174 256,248 116,174" fill="#FFFFFF" />
      <polygon points="222,115 290,152 256,171 188,134" fill="#DC2626" />
      <polygon points="116,202 242,272 242,416 116,346" fill="#E4E4E7" />
      <polygon points="396,202 270,272 270,416 396,346" fill="#DC2626" />
      <path
        d="M300 314 L326 340 L368 282"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="24"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Wordmark({
  className = "",
  showIcon = true,
}: {
  className?: string;
  showIcon?: boolean;
}) {
  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap font-semibold tracking-tight text-ink ${className}`}>
      {showIcon && <OfikaMark className="h-6 w-6 shrink-0" />}
      <span>
        Ofika <span className="text-brand">Delivery</span>
      </span>
    </span>
  );
}

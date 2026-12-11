export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden>
      <rect width="48" height="48" rx="14" fill="#2b8fd6" />
      <path
        d="M14 20h15l4 9H15l-2-9zm0 0-2-5H9"
        stroke="#ffffff"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21 20c0-5.5 4.2-8.5 9.5-8.5 1.4 5.2-.2 8.5-2.2 8.5"
        fill="#5fc9a8"
      />
      <circle cx="17" cy="35" r="3.2" fill="#fff8ee" />
      <circle cx="31" cy="35" r="3.2" fill="#fff8ee" />
    </svg>
  );
}

export default function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark className="h-9 w-9 shrink-0" />
      <span
        className={`font-display text-xl font-extrabold tracking-tight ${
          dark ? "text-white" : "text-bc-ink"
        }`}
      >
        Baby<span className={dark ? "text-bc-mint" : "text-bc-sky"}>Coche</span>
      </span>
    </span>
  );
}

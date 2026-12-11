import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { name?: string };

export function CategoryIcon({
  name,
  className = "h-6 w-6",
  ...rest
}: IconProps) {
  const props = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true,
    ...rest,
  };

  switch (name) {
    case "stroller":
      return (
        <svg {...props}>
          <path d="M5 6h2l2.6 8.2a1 1 0 0 0 .95.68h7.55a1 1 0 0 0 .96-.72L21 8H9" />
          <path d="M12 8c0-2.8 2.2-5 5-5 1.8 0 3.2 1.2 3.6 3" />
          <circle cx="10.5" cy="18.5" r="2" />
          <circle cx="18" cy="18.5" r="2" />
        </svg>
      );
    case "buggy":
      return (
        <svg {...props}>
          <path d="M4 5h2.5l3.2 9.5h7.6L19.5 9H8.5" />
          <path d="M13.5 9c.5-2.6 2.3-4.2 4.8-4.2 1 0 1.8.4 2.2 1.2" />
          <circle cx="10" cy="18.5" r="1.8" />
          <circle cx="17.5" cy="18.5" r="1.8" />
        </svg>
      );
    case "twins":
      return (
        <svg {...props}>
          <path d="M3 6h2l2.5 8h11.2l1.8-5.5H7.2" />
          <path d="M10.5 8.5c0-2 1.4-3.5 3.2-3.5 1.3 0 2.3.8 2.8 2" />
          <path d="M15.5 8.5c.3-1.8 1.5-3 3-3 1.2 0 2 .8 2.3 2" />
          <circle cx="8" cy="18.5" r="1.8" />
          <circle cx="13.2" cy="18.5" r="1.8" />
          <circle cx="18.4" cy="18.5" r="1.8" />
        </svg>
      );
    case "shield":
      return (
        <svg {...props}>
          <path d="M12 3l7.5 3v5.8c0 4.9-3.2 8.7-7.5 10.2-4.3-1.5-7.5-5.3-7.5-10.2V6L12 3z" />
          <path d="M9 12.2l2.1 2.1 4.1-4.3" />
        </svg>
      );
    case "plane":
      return (
        <svg {...props}>
          <path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
        </svg>
      );
    case "baby":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="7.5" />
          <path d="M12 4.5c0 1.4 1 2.3 2.1 2.3" />
          <circle cx="9.5" cy="11.5" r=".7" fill="currentColor" stroke="none" />
          <circle cx="14.5" cy="11.5" r=".7" fill="currentColor" stroke="none" />
          <path d="M9.5 14.8c.7.9 1.6 1.3 2.5 1.3s1.8-.4 2.5-1.3" />
        </svg>
      );
    case "star":
      return (
        <svg {...props}>
          <path d="M12 3.5l2.6 5.3 5.9.8-4.2 4.1 1 5.8-5.3-2.8-5.3 2.8 1-5.8-4.2-4.1 5.9-.8L12 3.5z" />
        </svg>
      );
    case "compare":
      return (
        <svg {...props}>
          <rect x="3.5" y="4.5" width="7.5" height="15" rx="2" />
          <rect x="13" y="4.5" width="7.5" height="15" rx="2" />
          <path d="M6 9h2.5M6 12.5h2.5M15.5 9H18M15.5 12.5H18" />
        </svg>
      );
    case "bag":
      return (
        <svg {...props}>
          <path d="M6 8h12l1.2 11a1.5 1.5 0 0 1-1.5 1.7H6.3A1.5 1.5 0 0 1 4.8 19L6 8z" />
          <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
          <path d="M9 12.5h6" />
        </svg>
      );
    case "carseat":
      return (
        <svg {...props}>
          <path d="M7 4.5h4.2c1.2 0 2.2.8 2.5 2l1.1 4.8a2 2 0 0 0 2 1.6h1.7a1.5 1.5 0 0 1 1.5 1.5V16a2 2 0 0 1-2 2H8.5A3.5 3.5 0 0 1 5 14.5V6.5a2 2 0 0 1 2-2z" />
          <path d="M6 20h12" />
        </svg>
      );
    case "spark":
      return (
        <svg {...props}>
          <path d="M12 3l1.8 4.8L18.5 9.5l-4.7 1.7L12 16l-1.8-4.8L5.5 9.5l4.7-1.7L12 3z" />
          <path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z" />
        </svg>
      );
    case "wrench":
      return (
        <svg {...props}>
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>
      );
    case "ruler":
      return (
        <svg {...props}>
          <rect x="3" y="7" width="18" height="10" rx="2" />
          <path d="M7 7v3M11 7v4M15 7v3M19 7v2" />
        </svg>
      );
    case "book":
      return (
        <svg {...props}>
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16z" />
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        </svg>
      );
    case "chat":
      return (
        <svg {...props}>
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v4l2.5 2.5" />
        </svg>
      );
  }
}

export function CheckIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M5 13l4 4L19 7" />
    </svg>
  );
}

export function MinusIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" className={className} aria-hidden>
      <path d="M6 12h12" />
    </svg>
  );
}

export function ArrowRightIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function ExternalIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M14 5h5v5M19 5l-9 9M10 6H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" />
    </svg>
  );
}

export function InfoIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 16v-4M12 8h.01" />
    </svg>
  );
}

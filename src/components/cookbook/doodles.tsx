import type { SVGProps } from "react";

interface DoodleProps extends SVGProps<SVGSVGElement> {
  kind: string;
}

export function KitchenDoodle({ kind, className = "h-8 w-8", ...rest }: DoodleProps) {
  switch (kind) {
    case "whisk":
      return (
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className} {...rest}>
          <path d="M12 36L22 26" />
          <path d="M9 39c1.5 1.5 4 1.5 5.5 0l3-3-5.5-5.5-3 3c-1.5 1.5-1.5 4 0 5.5Z" />
          <path d="M22 26c4-9 10-15 15-15 0 5-6 11-15 15Z" />
          <path d="M22 26c6-7 13-12 16-9-3 3-8 10-16 9Z" />
          <path d="M22 26c2-8 6-14 11-16-2 5-5 11-11 16Z" />
        </svg>
      );
    case "cake":
      return (
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className} {...rest}>
          <path d="M10 38h28" />
          <rect x="12" y="22" width="24" height="16" rx="3" />
          <path d="M12 27c2.5 2 5.5 2 8 0s5.5-2 8 0 5.5 2 8 0" />
          <path d="M24 22v-7" />
          <path d="M24 10c2 2 2 4.5 0 5.5-2-1-2-3.5 0-5.5Z" />
          <circle cx="18" cy="19" r="2" />
          <circle cx="30" cy="19" r="2" />
        </svg>
      );
    case "cookie":
      return (
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className} {...rest}>
          <path d="M36 22a4 4 0 0 1-4-4 4 4 0 0 1-4-4 14 14 0 1 0 12 14 4 4 0 0 1-4-6Z" />
          <circle cx="19" cy="21" r="1.4" fill="currentColor" />
          <circle cx="26" cy="28" r="1.4" fill="currentColor" />
          <circle cx="18" cy="30" r="1.4" fill="currentColor" />
          <circle cx="30" cy="22" r="1.2" fill="currentColor" />
        </svg>
      );
    case "dumpling":
      return (
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className} {...rest}>
          <path d="M10 31c0-9 6.3-16 14-16s14 7 14 16c0 3.5-3.5 5-14 5s-14-1.5-14-5Z" />
          <path d="M16 18c-2-3-5-3-5 1" />
          <path d="M32 18c2-3 5-3 5 1" />
          <ellipse cx="24" cy="28" rx="4.5" ry="3" />
          <circle cx="22.5" cy="28" r="0.8" fill="currentColor" />
          <circle cx="25.5" cy="28" r="0.8" fill="currentColor" />
          <circle cx="19" cy="24" r="1" fill="currentColor" />
          <circle cx="29" cy="24" r="1" fill="currentColor" />
        </svg>
      );
    case "pasta":
      return (
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className} {...rest}>
          <path d="M10 26h28c0 7.5-6.3 13-14 13s-14-5.5-14-13Z" />
          <path d="M15 26c1-4 4-6 9-6s8 2 9 6" />
          <path d="M18 14c0 2.5 2 3.5 2 6" />
          <path d="M24 11c0 2.5 2 3.5 2 6" />
          <path d="M30 14c0 2.5 2 3.5 2 6" />
        </svg>
      );
    case "challah":
      return (
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className} {...rest}>
          <path d="M8 26c4-8 10-10 16-10s12 2 16 10c-4 6-10 8-16 8s-12-2-16-8Z" />
          <path d="M16 18c3 5 3 11 0 15" />
          <path d="M24 16c3 5 3 13 0 18" />
          <path d="M32 18c3 5 3 11 0 15" />
        </svg>
      );
    case "pie":
    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className} {...rest}>
          <path d="M9 27h30l-3 10H12l-3-10Z" />
          <path d="M10 27c2-7 8-12 14-12s12 5 14 12" />
          <path d="M18 20l12 7" />
          <path d="M30 20l-12 7" />
        </svg>
      );
  }
}

export function HeartDoodle({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 20.4c-.3 0-.6-.1-.8-.3C6.1 15.8 3 12.7 3 8.8 3 5.9 5.2 3.8 8 3.8c1.6 0 3.1.8 4 2.1.9-1.3 2.4-2.1 4-2.1 2.8 0 5 2.1 5 5 0 3.9-3.1 7-8.2 11.3-.2.2-.5.3-.8.3Z" />
    </svg>
  );
}

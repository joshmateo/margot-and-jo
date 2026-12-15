import type { ReactNode } from "react";

export function RibbonBowSvg({ className = "h-16 w-36" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 86"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Left ribbon loop & tail */}
      <path
        d="M84 36 C64 12, 24 6, 16 26 C10 40, 26 48, 42 46 C28 54, 18 68, 28 76 C42 84, 68 62, 84 44 Z"
        fill="#F6B5C6"
        stroke="#E67E9D"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M25 32 C42 30, 62 35, 80 40"
        stroke="#E67E9D"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Right ribbon loop & tail */}
      <path
        d="M96 36 C116 12, 156 6, 164 26 C170 40, 154 48, 138 46 C152 54, 162 68, 152 76 C138 84, 112 62, 96 44 Z"
        fill="#F6B5C6"
        stroke="#E67E9D"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M155 32 C138 30, 118 35, 100 40"
        stroke="#E67E9D"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Center Heart Knot */}
      <path
        d="M90 54 C84 48, 74 42, 74 34 C74 28, 79 25, 84 27 C87 28, 89 30, 90 32 C91 30, 93 28, 96 27 C101 25, 106 28, 106 34 C106 42, 96 48, 90 54 Z"
        fill="#F08EAE"
        stroke="#D8678B"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function RoseCakeSvg({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 56"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Bottom Tier */}
      <rect
        x="10"
        y="30"
        width="44"
        height="18"
        rx="4"
        fill="#F6B5C6"
        stroke="#E67E9D"
        strokeWidth="2"
      />
      <path
        d="M10 36 C15 41, 21 41, 26 36 C31 41, 37 41, 42 36 C47 41, 51 40, 54 36"
        stroke="#FFF"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Top Tier */}
      <rect
        x="18"
        y="17"
        width="28"
        height="14"
        rx="3"
        fill="#FADFDF"
        stroke="#E67E9D"
        strokeWidth="2"
      />
      {/* Rose Topper */}
      <circle cx="32" cy="12" r="5" fill="#F08EAE" stroke="#D8678B" strokeWidth="1.6" />
      <circle cx="25" cy="14" r="3.5" fill="#F6B5C6" stroke="#E67E9D" strokeWidth="1.5" />
      <circle cx="39" cy="14" r="3.5" fill="#F6B5C6" stroke="#E67E9D" strokeWidth="1.5" />
    </svg>
  );
}

export function BotanicalSprigSvg({
  className = "h-5 w-24",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 26"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 18 C36 16, 78 13, 112 10"
        stroke="#E67E9D"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <ellipse cx="30" cy="12" rx="6" ry="2.5" transform="rotate(-24 30 12)" fill="#F39DB6" />
      <ellipse cx="48" cy="19" rx="6" ry="2.5" transform="rotate(20 48 19)" fill="#F39DB6" />
      <ellipse cx="66" cy="10" rx="6.5" ry="2.5" transform="rotate(-22 66 10)" fill="#F39DB6" />
      <ellipse cx="84" cy="17" rx="6" ry="2.5" transform="rotate(18 84 17)" fill="#F39DB6" />
      <ellipse cx="98" cy="8" rx="5" ry="2.2" transform="rotate(-25 98 8)" fill="#E67E9D" />
    </svg>
  );
}

export function WavyDivider({ className = "my-8 w-full" }: { className?: string }) {
  return (
    <div className={className} aria-hidden="true">
      <svg
        viewBox="0 0 600 10"
        preserveAspectRatio="none"
        className="h-2.5 w-full text-[var(--lavender)]"
        fill="none"
      >
        <path
          d="M0 5 Q 7.5 1, 15 5 T 30 5 T 45 5 T 60 5 T 75 5 T 90 5 T 105 5 T 120 5 T 135 5 T 150 5 T 165 5 T 180 5 T 195 5 T 210 5 T 225 5 T 240 5 T 255 5 T 270 5 T 285 5 T 300 5 T 315 5 T 330 5 T 345 5 T 360 5 T 375 5 T 390 5 T 405 5 T 420 5 T 435 5 T 450 5 T 465 5 T 480 5 T 495 5 T 510 5 T 525 5 T 540 5 T 555 5 T 570 5 T 585 5 T 600 5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export function ScallopedMetaCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`overflow-hidden rounded-xl border border-[#F3B7BB]/55 shadow-xs ${className}`}
    >
      {/* Top Scallop Bar */}
      <svg
        viewBox="0 0 240 18"
        preserveAspectRatio="none"
        className="block h-4 w-full text-[#F3B7BB]"
        aria-hidden="true"
      >
        <path
          d="M0 0 H240 V9 Q225 18 210 9 Q195 18 180 9 Q165 18 150 9 Q135 18 120 9 Q105 18 90 9 Q75 18 60 9 Q45 18 30 9 Q15 18 0 9 Z"
          fill="currentColor"
        />
      </svg>

      <div className="lattice-blush px-5 py-5">{children}</div>

      {/* Bottom Scallop Bar */}
      <svg
        viewBox="0 0 240 18"
        preserveAspectRatio="none"
        className="block h-4 w-full text-[#F3B7BB]"
        aria-hidden="true"
      >
        <path
          d="M0 18 H240 V9 Q225 0 210 9 Q195 0 180 9 Q165 0 150 9 Q135 0 120 9 Q105 0 90 9 Q75 0 60 9 Q45 0 30 9 Q15 0 0 9 Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
}

export function ScallopedMedallion({
  children,
  showBow = false,
  className = "",
}: {
  children: ReactNode;
  showBow?: boolean;
  className?: string;
}) {
  return (
    <div className={`relative mx-auto ${className}`}>
      {showBow && (
        <div className="pointer-events-none relative z-10 -mb-7 flex justify-center">
          <RibbonBowSvg className="h-16 w-40 drop-shadow-xs sm:h-20 sm:w-48" />
        </div>
      )}
      <div className="relative rounded-[2.75rem] border-[3px] border-[var(--lavender)] bg-[var(--blush)] p-3 shadow-md shadow-[#6C618E]/10">
        <div className="rounded-[2.15rem] border-2 border-dotted border-[var(--lavender)] px-6 py-8 text-center sm:px-10 sm:py-10">
          {children}
        </div>
      </div>
    </div>
  );
}

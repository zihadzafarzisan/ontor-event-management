import React from "react";

export function FitosaunaWordmark({ className = "h-5 w-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 218 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="FITOSAUNA"
    >
      {/* F */}
      <path d="M2 22V2H15.5V4.4H4.9V10.8H13.8V13.2H4.9V22H2Z" fill="currentColor" />
      {/* I */}
      <path d="M23 22V2H25.9V22H23Z" fill="currentColor" />
      {/* T */}
      <path d="M39.5 22V4.4H32.5V2H49.4V4.4H42.4V22H39.5Z" fill="currentColor" />
      {/* Stylized O with offset organic inner dot */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M65.8 1.5C72.4 1.5 77.2 6.1 77.2 12C77.2 17.9 72.4 22.5 65.8 22.5C59.2 22.5 54.4 17.9 54.4 12C54.4 6.1 59.2 1.5 65.8 1.5ZM65.8 4C60.8 4 57.5 7.4 57.5 12C57.5 16.6 60.8 20 65.8 20C70.8 20 74.1 16.6 74.1 12C74.1 7.4 70.8 4 65.8 4Z"
        fill="currentColor"
      />
      <circle cx="62.2" cy="9.1" r="2.2" fill="currentColor" />
      {/* S */}
      <path
        d="M90.5 22.4C86 22.4 82.9 20.4 82.4 17.1H85.4C85.9 19 87.8 20.1 90.5 20.1C93.2 20.1 95.1 18.8 95.1 16.9C95.1 15 93.6 14 90.2 13.1L88.3 12.6C84.7 11.7 83 10 83 7.2C83 3.9 85.9 1.6 90.1 1.6C94.3 1.6 97.1 3.7 97.5 6.8H94.6C94.1 5 92.4 3.9 90.1 3.9C87.6 3.9 85.9 5.2 85.9 7C85.9 8.8 87.2 9.7 90.2 10.5L92.1 11C96.1 12 98 13.7 98 16.7C98 20.2 95 22.4 90.5 22.4Z"
        fill="currentColor"
      />
      {/* Open geometric A */}
      <path d="M104.2 22L112.4 2H115.4L123.6 22H120.5L113.9 5.4L107.3 22H104.2Z" fill="currentColor" />
      {/* U */}
      <path
        d="M137.4 22.4C132.1 22.4 128.9 19.3 128.9 14.1V2H131.8V14C131.8 17.8 133.9 20 137.4 20C140.9 20 143 17.8 143 14V2H145.9V14.1C145.9 19.3 142.7 22.4 137.4 22.4Z"
        fill="currentColor"
      />
      {/* N */}
      <path
        d="M155.4 22V2H158.2L170.3 17.4V2H173.1V22H170.4L158.2 6.5V22H155.4Z"
        fill="currentColor"
      />
      {/* Open geometric A */}
      <path d="M180.4 22L188.6 2H191.6L199.8 22H196.7L190.1 5.4L183.5 22H180.4Z" fill="currentColor" />
    </svg>
  );
}

export function LeafPetalIcon({
  variant = "four",
  className = "inline-block h-[0.72em] w-[0.72em] align-middle",
}: {
  variant?: "two" | "four";
  className?: string;
}) {
  if (variant === "two") {
    return (
      <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
        <path
          d="M18 18C18 10 24 4 31 5C32 12 26 18 18 18Z"
          fill="#D2942D"
        />
        <path
          d="M18 18C18 26 12 32 5 31C4 24 10 18 18 18Z"
          fill="#D2942D"
        />
        <circle cx="18" cy="18" r="2.2" fill="#FCF6EC" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <path d="M18 17C14 11 10 6 5 6C5 11 10 15 17 18Z" fill="#D2942D" />
      <path d="M18 17C22 11 26 6 31 6C31 11 26 15 19 18Z" fill="#D2942D" />
      <path d="M18 19C14 25 10 30 5 30C5 25 10 21 17 18Z" fill="#D2942D" />
      <path d="M18 19C22 25 26 30 31 30C31 25 26 21 19 18Z" fill="#D2942D" />
    </svg>
  );
}

export function ArrowRightIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <path
        d="M2.5 8H13.5M13.5 8L9 3.5M13.5 8L9 12.5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function ArrowUpRightIcon({ className = "h-3 w-3" }: { className?: string }) {
  return (
    <svg viewBox="0 0 14 14" fill="none" className={className} aria-hidden="true">
      <path
        d="M3 11L11 3M11 3H5M11 3V9"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function ArrowUpIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <path
        d="M8 13.5V2.5M8 2.5L3.5 7M8 2.5L12.5 7"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function PlusCircleIcon({
  open = false,
  className = "h-3.5 w-3.5",
}: {
  open?: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1" />
      <path d="M5 8H11" stroke="currentColor" strokeWidth="1" />
      {!open && <path d="M8 5V11" stroke="currentColor" strokeWidth="1" />}
    </svg>
  );
}

export function CheckCircleIcon({ className = "h-4 w-4 shrink-0" }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 18" fill="none" className={className} aria-hidden="true">
      <circle cx="9" cy="9" r="7.5" stroke="currentColor" strokeWidth="1.15" />
      <path
        d="M5.75 9.25L7.9 11.4L12.5 6.8"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function CrossCircleIcon({ className = "h-4 w-4 shrink-0" }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 18" fill="none" className={className} aria-hidden="true">
      <circle cx="9" cy="9" r="7.5" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.45" />
      <path
        d="M6.4 6.4L11.6 11.6M11.6 6.4L6.4 11.6"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeOpacity="0.55"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function WhatsAppOutlineIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 3C7.03 3 3 6.94 3 11.8C3 13.48 3.49 15.05 4.33 16.38L3.25 20.75L7.82 19.62C9.09 20.25 10.51 20.6 12 20.6C16.97 20.6 21 16.66 21 11.8C21 6.94 16.97 3 12 3Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M9.3 8.8C9.05 8.25 8.8 8.25 8.5 8.25C8.25 8.25 7.9 8.35 7.6 8.68C7.3 9.02 6.65 9.6 6.65 10.85C6.65 12.1 7.55 13.3 7.7 13.5C7.85 13.7 9.48 16.25 12.1 17.25C14.2 18.05 14.65 17.9 15.12 17.85C15.6 17.8 16.65 17.22 16.85 16.62C17.05 16.02 17.05 15.52 16.98 15.4C16.9 15.28 16.72 15.2 16.45 15.06C16.18 14.92 14.85 14.28 14.6 14.18C14.35 14.08 14.18 14.04 14 14.32C13.82 14.6 13.3 15.2 13.15 15.38C13 15.55 12.84 15.58 12.56 15.44C12.28 15.3 11.4 15.02 10.35 14.1C9.54 13.38 9 12.5 8.84 12.22C8.68 11.95 8.82 11.8 8.96 11.66C9.1 11.53 9.26 11.32 9.4 11.15C9.54 10.98 9.58 10.85 9.68 10.67C9.78 10.48 9.73 10.32 9.66 10.18C9.58 10.04 9.45 9.15 9.3 8.8Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function CartOutlineIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M3.5 5H6.2L8.2 15.2H18.2L20.2 8H7.2"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9.6" cy="18.6" r="1.3" fill="currentColor" />
      <circle cx="17.1" cy="18.6" r="1.3" fill="currentColor" />
    </svg>
  );
}

export function GuaranteePebbleMark({ className = "h-36 w-36" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 160" fill="none" className={className} aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M84 14C121 14 148 41 148 79C148 117 119 146 80 146C41 146 14 118 14 82C14 44 47 14 84 14ZM77 24C45 26 24 51 24 81C24 111 49 135 81 135C113 135 137 111 137 81C137 50 109 22 77 24Z"
        fill="#27221A"
      />
      <circle cx="56" cy="60" r="14" fill="#27221A" />
    </svg>
  );
}

export function CertMark({ id }: { id: "ce" | "latvia" | "rohs" }) {
  if (id === "ce") {
    return (
      <svg viewBox="0 0 132 82" fill="none" className="h-16 w-auto text-[#27221A]" aria-label="CE">
        <path
          d="M52 14.5C48.8 13.5 45.4 13 42 13C26.5 13 14 25.5 14 41C14 56.5 26.5 69 42 69C45.4 69 48.8 68.5 52 67.5V56.4C48.9 57.9 45.5 58.6 42 58.6C32.3 58.6 24.4 50.7 24.4 41C24.4 31.3 32.3 23.4 42 23.4C45.5 23.4 48.9 24.1 52 25.6V14.5Z"
          fill="currentColor"
        />
        <path
          d="M118 14.5C114.8 13.5 111.4 13 108 13C92.5 13 80 25.5 80 41C80 56.5 92.5 69 108 69C111.4 69 114.8 68.5 118 67.5V56.4C114.9 57.9 111.5 58.6 108 58.6C100.2 58.6 93.6 53.5 91.3 46.2H112.5V35.8H91.3C93.6 28.5 100.2 23.4 108 23.4C111.5 23.4 114.9 24.1 118 25.6V14.5Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (id === "latvia") {
    return (
      <div className="text-center font-medium tracking-[-0.03em] text-[#27221A] leading-[0.98] text-[2rem] md:text-[2.35rem]">
        <div>Handmade</div>
        <div>in Latvia</div>
      </div>
    );
  }

  return (
    <svg viewBox="0 0 120 120" fill="none" className="h-24 w-24 text-[#27221A]" aria-label="RoHS">
      <circle cx="60" cy="60" r="52" stroke="currentColor" strokeWidth="3.5" />
      <path
        d="M36 53L53 69L84 31"
        stroke="currentColor"
        strokeWidth="9"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <text
        x="60"
        y="95"
        textAnchor="middle"
        fill="currentColor"
        fontSize="24"
        fontWeight="600"
        fontFamily="var(--font-archivo), sans-serif"
      >
        RoHS
      </text>
    </svg>
  );
}

export function GoogleBadgeIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M21.8 12.23C21.8 11.46 21.73 10.72 21.6 10H12V14.26H17.5C17.26 15.52 16.54 16.58 15.46 17.3V20.06H18.78C20.72 18.27 21.8 15.5 21.8 12.23Z"
        fill="currentColor"
      />
      <path
        d="M12 22C14.76 22 17.08 21.08 18.78 19.52L15.46 16.95C14.54 17.56 13.38 17.94 12 17.94C9.34 17.94 7.08 16.14 6.28 13.72H2.86V16.37C4.54 19.72 8 22 12 22Z"
        fill="currentColor"
      />
      <path
        d="M6.28 13.72C6.07 13.11 5.95 12.46 5.95 11.8C5.95 11.14 6.07 10.49 6.28 9.88V7.23H2.86C2.16 8.62 1.76 10.17 1.76 11.8C1.76 13.43 2.16 14.98 2.86 16.37L6.28 13.72Z"
        fill="currentColor"
      />
      <path
        d="M12 5.66C13.5 5.66 14.84 6.18 15.9 7.2L18.84 4.26C17.07 2.61 14.76 1.6 12 1.6C8 1.6 4.54 3.88 2.86 7.23L6.28 9.88C7.08 7.46 9.34 5.66 12 5.66Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function EuFundingBadges() {
  return (
    <div className="flex flex-wrap items-center gap-8 text-[#27221A]">
      {/* Funded by EU NextGenerationEU */}
      <div className="flex flex-col items-center gap-1.5">
        <svg viewBox="0 0 110 72" fill="none" className="h-14 w-auto" aria-label="European Union Flag">
          <rect x="2" y="2" width="106" height="68" stroke="currentColor" strokeWidth="2" />
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i * 30 - 90) * (Math.PI / 180);
            const cx = 55 + Math.cos(angle) * 21;
            const cy = 36 + Math.sin(angle) * 21;
            return <circle key={i} cx={cx} cy={cy} r="2.1" fill="currentColor" />;
          })}
        </svg>
        <div className="text-center leading-[1.12] text-[11px]">
          <div className="font-semibold">Funded by</div>
          <div className="font-semibold">the European Union</div>
          <div className="opacity-70 text-[10px]">NextGenerationEU</div>
        </div>
      </div>

      {/* 2027 National Development Plan */}
      <div className="flex flex-col items-center gap-1">
        <div className="flex items-end gap-1.5 h-8">
          <span className="inline-block w-2 h-6 border border-[#27221A]" />
          <span className="inline-block w-2 h-8 border border-[#27221A]" />
        </div>
        <div className="text-[26px] font-bold leading-none tracking-[-0.04em]">2027</div>
        <div className="text-center text-[10px] font-semibold leading-[1.15]">
          <div>National</div>
          <div>Development Plan</div>
        </div>
      </div>
    </div>
  );
}

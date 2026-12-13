/** duely mark: a calendar page with a check, the deadline handled. */
export function LogoMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <rect width="40" height="40" rx="11" fill="var(--primary)" />
      <rect x="9" y="11" width="22" height="20" rx="4" fill="#fff" />
      <rect x="9" y="11" width="22" height="6" rx="3" fill="#fff" />
      <rect x="9" y="15" width="22" height="2.4" fill="var(--primary)" opacity=".18" />
      <rect x="14" y="8" width="2.6" height="6" rx="1.3" fill="#fff" />
      <rect x="23.4" y="8" width="2.6" height="6" rx="1.3" fill="#fff" />
      <path d="m15 24.2 3.4 3.3 6.8-7" fill="none" stroke="var(--primary)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-heading text-[24px] font-extrabold leading-none tracking-tight ${className}`}>
      duely<span className="text-primary">.</span>
    </span>
  );
}

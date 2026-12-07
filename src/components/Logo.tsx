export function Logo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="9" fill="#4A6250" />
      <circle cx="16" cy="17" r="8.5" fill="none" stroke="#F5F2EC" strokeWidth="2" />
      <circle cx="16" cy="17" r="4" fill="#EFE1B3" />
      <path d="M9 8.5h14" stroke="#EDD1CA" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

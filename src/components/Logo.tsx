export function Logo({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden>
      <rect width="36" height="36" rx="11" fill="#EF6A45" />
      <path d="M8 18h20a10 10 0 0 1-20 0Z" fill="#FFFFFF" />
      <path d="M12 18c1-3 3-4 6-4s5 1 6 4" fill="none" stroke="#FBD677" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M21 7.5 25.5 15M24.5 7 27.5 13" stroke="#2B2739" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

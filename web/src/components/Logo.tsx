export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 42 42" aria-hidden="true">
      <rect width="42" height="42" rx="11" fill="#363a5d" />
      <path d="M13 10v20h16" stroke="#dcdbe7" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M19 21l4 4 8-9" stroke="#a4a2b5" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("h-10 w-10 text-primary", className)} aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.6" />
      <text x="32" y="42" textAnchor="middle" fontFamily="Cormorant Garamond, Georgia, serif" fontSize="30" fontWeight="600" fill="currentColor">G</text>
      <path d="M20 47 L44 47" stroke="currentColor" strokeWidth="0.8" />
      <path d="M32 9 l2 3 -2 3 -2 -3z" fill="currentColor" />
    </svg>
  );
}

export function Logo({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("flex items-center gap-3", className)}>
      <LogoMark />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-2xl font-semibold tracking-[0.18em] text-foreground">GENTIL</span>
          <span className="mt-1 text-[0.6rem] uppercase tracking-[0.35em] text-primary">Barbearia · Itu</span>
        </span>
      )}
    </span>
  );
}

export function AppSpinner({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex min-h-[50vh] items-center justify-center ${className}`}
    >
      <div
        className="h-9 w-9 animate-spin rounded-full border-2 border-[var(--line)] border-t-[var(--ink)]"
        aria-hidden
      />
    </div>
  );
}

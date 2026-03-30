export function InlineSpinner({
  size = "md",
  light = false,
  className = "",
}: {
  size?: "sm" | "md";
  light?: boolean;
  className?: string;
}) {
  const dim = size === "sm" ? "h-3.5 w-3.5 border-2" : "h-4 w-4 border-2";
  const colors = light
    ? "border-white/35 border-t-white"
    : "border-[var(--line-strong)] border-t-[var(--ink)]";
  return (
    <span
      className={`inline-block shrink-0 animate-spin rounded-full ${dim} ${colors} ${className}`}
      aria-hidden
    />
  );
}

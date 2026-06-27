type BrandLogoProps = {
  size?: "sm" | "xs";
  variant?: "surface" | "inverse";
  className?: string;
};

export function BrandLogo({
  size = "sm",
  variant = "surface",
  className = "",
}: BrandLogoProps) {
  const sizeClass = size === "sm" ? "text-sm" : "text-xs";
  const wordClass =
    variant === "inverse" ? "text-zinc-100" : "text-app-primary";
  const tldClass = variant === "inverse" ? "text-zinc-500" : "text-app-muted";

  return (
    <div className={`font-mono tracking-tight ${sizeClass} ${className}`}>
      <span className={wordClass}>api</span>
      <span className="text-app-accent">2</span>
      <span className={wordClass}>model</span>
      <span className={tldClass}>.dev</span>
    </div>
  );
}

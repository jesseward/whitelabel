import React from "react";

interface SpinnerProps {
  label?: string;
  sizeClass?: string;
  colorClass?: string;
  className?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({
  label = "Loading",
  sizeClass = "h-12 w-12",
  colorClass = "border-[3px] border-[var(--ink)] border-t-[var(--riso-red)]",
  className = "",
}) => (
  <div
    role="status"
    aria-label={label}
    className={`animate-spin rounded-full ${sizeClass} ${colorClass} ${className}`.trim()}
  />
);

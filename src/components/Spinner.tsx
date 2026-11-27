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
  colorClass = "border-t-2 border-b-2 border-indigo-500",
  className = "",
}) => (
  <div
    role="status"
    aria-label={label}
    className={`animate-spin rounded-full ${sizeClass} ${colorClass} ${className}`.trim()}
  />
);

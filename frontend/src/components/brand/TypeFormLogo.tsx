import React from "react";
import { APP_NAME } from "@/lib/constants";

interface TypeFormLogoProps {
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function TypeFormLogo({
  showWordmark = true,
  size = "md",
  className = "",
}: TypeFormLogoProps): React.ReactElement {
  const iconDim = size === "sm" ? 20 : size === "lg" ? 28 : 24;
  const textSize = size === "sm" ? "text-[15px]" : size === "lg" ? "text-[20px]" : "text-[17px]";

  return (
    <span className={`inline-flex items-center gap-2 select-none ${className}`}>
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="2" y="4" width="7" height="20" rx="3.5" fill="currentColor" />
        <rect x="12" y="4" width="14" height="20" rx="6" fill="currentColor" />
        <circle cx="19" cy="14" r="2.6" fill="#ECCFFA" />
      </svg>
      {showWordmark ? (
        <span className={`font-semibold tracking-tight ${textSize}`}>{APP_NAME}</span>
      ) : null}
    </span>
  );
}

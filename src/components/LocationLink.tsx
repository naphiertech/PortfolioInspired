import React from "react";
import { AUTHOR_INFO } from "@/lib/siteConfig";

export function PhilippineFlag({
  className = "w-[15px] h-[10px]",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`inline-block shrink-0 rounded-[1.5px] ring-1 ring-black/15 dark:ring-white/20 ${className}`}
    >
      {/* Top royal blue band */}
      <rect width="24" height="8" fill="#0038A8" />
      {/* Bottom crimson red band */}
      <rect y="8" width="24" height="8" fill="#CE1126" />
      {/* Left white equilateral triangle */}
      <polygon points="0,0 11.2,8 0,16" fill="#FFFFFF" />
      {/* Golden 8-ray sun */}
      <circle cx="4.1" cy="8" r="1.65" fill="#FCD116" />
      <g stroke="#FCD116" strokeWidth="0.6" strokeLinecap="round">
        <line x1="4.1" y1="5.2" x2="4.1" y2="10.8" />
        <line x1="1.3" y1="8" x2="6.9" y2="8" />
        <line x1="2.15" y1="6.05" x2="6.05" y2="9.95" />
        <line x1="6.05" y1="6.05" x2="2.15" y2="9.95" />
      </g>
      {/* Three golden corner stars */}
      <circle cx="1.6" cy="2.6" r="0.7" fill="#FCD116" />
      <circle cx="1.6" cy="13.4" r="0.7" fill="#FCD116" />
      <circle cx="8.6" cy="8" r="0.7" fill="#FCD116" />
    </svg>
  );
}

export interface LocationLinkProps {
  label?: string;
  className?: string;
  flagClassName?: string;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  showFlag?: boolean;
}

/**
 * Clickable Zamboanga City, PH link opening Google Maps with an inline SVG Philippine flag
 * (renders reliably on Windows where flag emojis fall back to "PH").
 */
export function LocationLink({
  label = AUTHOR_INFO.location,
  className = "",
  flagClassName,
  prefix,
  suffix,
  showFlag = true,
}: LocationLinkProps) {
  return (
    <a
      href={AUTHOR_INFO.locationMapsUrl}
      target="_blank"
      rel="noopener noreferrer"
      title="Open Zamboanga City, Philippines in Google Maps"
      aria-label={`${label} — open in Google Maps`}
      className={`inline-flex items-center gap-1.5 hover:underline underline-offset-4 decoration-current/45 hover:decoration-current transition-colors cursor-pointer ${className}`}
    >
      {prefix}
      <span className="truncate">{label}</span>
      {showFlag && <PhilippineFlag className={flagClassName} />}
      {suffix}
    </a>
  );
}

export default LocationLink;

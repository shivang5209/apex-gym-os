import React from 'react';

interface ApexLogoProps {
  size?: number;
  className?: string;
}

/**
 * Reusable APEX GYM OS brand mark matching public/favicon.svg.
 */
export const ApexLogo: React.FC<ApexLogoProps> = ({ size = 36, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="APEX GYM OS Logo"
  >
    <rect width="64" height="64" rx="16" fill="#0F1115" />
    <rect
      x="3"
      y="3"
      width="58"
      height="58"
      rx="13"
      stroke="#C8F135"
      strokeOpacity="0.45"
      strokeWidth="2"
    />
    <rect x="13" y="22" width="6" height="20" rx="3" fill="#C8F135" />
    <rect x="45" y="22" width="6" height="20" rx="3" fill="#C8F135" />
    <rect x="19" y="29" width="26" height="6" rx="3" fill="#FFFFFF" />
    <path
      d="M26 24L32 14L38 24"
      stroke="#C8F135"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

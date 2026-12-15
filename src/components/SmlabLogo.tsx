import React from "react";

interface SmlabLogoProps {
  compact?: boolean;
  height?: number;
}

export function SmlabLogo({ compact = false, height = 36 }: SmlabLogoProps) {
  if (compact) {
    return (
      <svg
        width={height}
        height={height}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="SM-LAB"
      >
        <rect x="6" y="6" width="28" height="28" rx="6" fill="#09658F" />
        <rect x="12" y="2" width="3" height="4" rx="1" fill="#09658F" />
        <rect x="18.5" y="2" width="3" height="4" rx="1" fill="#09658F" />
        <rect x="25" y="2" width="3" height="4" rx="1" fill="#09658F" />
        <rect x="12" y="34" width="3" height="4" rx="1" fill="#09658F" />
        <rect x="18.5" y="34" width="3" height="4" rx="1" fill="#09658F" />
        <rect x="25" y="34" width="3" height="4" rx="1" fill="#09658F" />
        <rect x="2" y="12" width="4" height="3" rx="1" fill="#09658F" />
        <rect x="2" y="18.5" width="4" height="3" rx="1" fill="#09658F" />
        <rect x="2" y="25" width="4" height="3" rx="1" fill="#09658F" />
        <rect x="34" y="12" width="4" height="3" rx="1" fill="#09658F" />
        <rect x="34" y="18.5" width="4" height="3" rx="1" fill="#09658F" />
        <rect x="34" y="25" width="4" height="3" rx="1" fill="#09658F" />
        <path
          d="M20 11C16.6863 11 14 13.6863 14 17C14 19.2208 15.2066 21.1599 17 22.1973V24.5C17 25.0523 17.4477 25.5 18 25.5H22C22.5523 25.5 23 25.0523 23 24.5V22.1973C24.7934 21.1599 26 19.2208 26 17C26 13.6863 23.3137 11 20 11Z"
          fill="#FFFFFF"
        />
        <rect x="18" y="27" width="4" height="2" rx="1" fill="#FFFFFF" />
      </svg>
    );
  }

  const width = Math.round((height / 40) * 176);
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 176 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Logo SM-LAB"
    >
      <rect x="6" y="6" width="28" height="28" rx="6" fill="#09658F" />
      <rect x="12" y="2" width="3" height="4" rx="1" fill="#09658F" />
      <rect x="18.5" y="2" width="3" height="4" rx="1" fill="#09658F" />
      <rect x="25" y="2" width="3" height="4" rx="1" fill="#09658F" />
      <rect x="12" y="34" width="3" height="4" rx="1" fill="#09658F" />
      <rect x="18.5" y="34" width="3" height="4" rx="1" fill="#09658F" />
      <rect x="25" y="34" width="3" height="4" rx="1" fill="#09658F" />
      <rect x="2" y="12" width="4" height="3" rx="1" fill="#09658F" />
      <rect x="2" y="18.5" width="4" height="3" rx="1" fill="#09658F" />
      <rect x="2" y="25" width="4" height="3" rx="1" fill="#09658F" />
      <rect x="34" y="12" width="4" height="3" rx="1" fill="#09658F" />
      <rect x="34" y="18.5" width="4" height="3" rx="1" fill="#09658F" />
      <rect x="34" y="25" width="4" height="3" rx="1" fill="#09658F" />
      <path
        d="M20 11C16.6863 11 14 13.6863 14 17C14 19.2208 15.2066 21.1599 17 22.1973V24.5C17 25.0523 17.4477 25.5 18 25.5H22C22.5523 25.5 23 25.0523 23 24.5V22.1973C24.7934 21.1599 26 19.2208 26 17C26 13.6863 23.3137 11 20 11Z"
        fill="#FFFFFF"
      />
      <rect x="18" y="27" width="4" height="2" rx="1" fill="#FFFFFF" />
      <text
        x="48"
        y="26"
        fill="#09658F"
        fontFamily="'Be Vietnam Pro', sans-serif"
        fontWeight="700"
        fontSize="20"
        letterSpacing="0.5"
      >
        SM-LAB
      </text>
    </svg>
  );
}

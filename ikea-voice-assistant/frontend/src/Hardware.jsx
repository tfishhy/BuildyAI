import React from 'react';

/* Line drawings of flat-pack hardware, one stroke weight, drawn on a 48 grid. */
const DRAWINGS = {
  dowel: (
    <>
      <rect x="10" y="20" width="28" height="8" rx="4" />
      <path d="M15 20v8M19 20v8M23 20v8M27 20v8M31 20v8" />
    </>
  ),
  cam: (
    <>
      <circle cx="24" cy="24" r="13" />
      <circle cx="24" cy="24" r="4.5" />
      <path d="M17 17.5 22 22M31 30.5 26 26" />
      <path d="M33 13l3-3" />
    </>
  ),
  screw: (
    <>
      <path d="M17 9h14l-2 6H19Z" />
      <path d="M21 15h6v20l-3 5-3-5Z" />
      <path d="M21 19l6-1.5M21 23l6-1.5M21 27l6-1.5M21 31l6-1.5" />
      <path d="M21 12h6" />
    </>
  ),
  pin: (
    <>
      <path d="M14 20h8v8h-8Z" />
      <path d="M22 22h14a2 2 0 0 1 0 4H22" />
    </>
  ),
  bracket: (
    <>
      <path d="M12 12h8v20h16v8H12Z" />
      <circle cx="16" cy="18" r="1.6" />
      <circle cx="30" cy="36" r="1.6" />
    </>
  ),
  panel: (
    <>
      <path d="M8 18 30 10l10 5-22 8Z" />
      <path d="M8 18v14l10 6V23" />
      <path d="M40 15v14l-22 9" />
    </>
  ),
  tool: (
    <>
      <path d="M29 9a7 7 0 0 0-6 10L10 32a3 3 0 0 0 4 4l13-13a7 7 0 0 0 10-6l-4 4-4-1-1-4Z" />
    </>
  ),
  box: (
    <>
      <path d="M8 16 24 9l16 7-16 7Z" />
      <path d="M8 16v17l16 7 16-7V16" />
      <path d="M24 23v17" />
      <path d="M16 12.5 32 19.5v6" />
    </>
  ),
};

export function kindOf(part) {
  const n = String(part.name || '').toLowerCase();
  if (/dowel/.test(n)) return 'dowel';
  if (/screw|bolt/.test(n)) return 'screw';
  if (/cam|lock|nut/.test(n)) return 'cam';
  if (/pin|peg|nail/.test(n)) return 'pin';
  if (/bracket|anchor|fitting|hinge/.test(n)) return 'bracket';
  if (/panel|board|shelf|top|side|divider|door|back|leg|rail/.test(n)) return 'panel';
  return /\d/.test(String(part.id)) ? 'screw' : 'panel';
}

export default function Hardware({ kind = 'box', size = 48, className = '' }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {DRAWINGS[kind] || DRAWINGS.box}
    </svg>
  );
}

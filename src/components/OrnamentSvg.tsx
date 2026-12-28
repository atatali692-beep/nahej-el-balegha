export function GoldRosette({className = 'w-16 h-16'}: {className?: string}) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <polygon
        points="60,6 74,34 106,30 88,56 114,74 82,82 78,112 60,90 42,112 38,82 6,74 32,56 14,30 46,34"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeOpacity="0.65"
      />
      <polygon
        points="60,18 72,44 98,44 76,60 86,86 60,72 34,86 44,60 22,44 48,44"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <rect
        x="38"
        y="38"
        width="44"
        height="44"
        transform="rotate(45 60 60)"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.7"
      />
      <circle cx="60" cy="60" r="16" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="60" cy="60" r="5" fill="currentColor" fillOpacity="0.85" />
    </svg>
  );
}

export function ChapterDivider({className = 'w-44'}: {className?: string}) {
  return (
    <div
      className={`flex items-center justify-center gap-3 text-[#C5A059] dark:text-[#DEC07D]/80 ${className}`}
      aria-hidden="true"
    >
      <span className="h-px flex-1 bg-current opacity-35" />
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" fill="none">
        <path
          d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"
          stroke="currentColor"
          strokeWidth="1.4"
          fill="currentColor"
          fillOpacity="0.2"
        />
      </svg>
      <span className="h-px flex-1 bg-current opacity-35" />
    </div>
  );
}

export function PageCornerFlourish({
  position,
}: {
  position: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
}) {
  const rotateMap = {
    'top-right': '',
    'top-left': '-scale-x-100',
    'bottom-right': '-scale-y-100',
    'bottom-left': '-scale-x-100 -scale-y-100',
  };
  return (
    <svg
      viewBox="0 0 40 40"
      className={`w-6 h-6 text-[#9A7B3E]/45 dark:text-[#C5A059]/35 pointer-events-none ${rotateMap[position]}`}
      fill="none"
      aria-hidden="true"
    >
      <path d="M38 4H12C7.58 4 4 7.58 4 12V38" stroke="currentColor" strokeWidth="1.2" />
      <path d="M34 8H14C10.69 8 8 10.69 8 14V34" stroke="currentColor" strokeWidth="0.7" />
      <circle cx="14" cy="14" r="1.8" fill="currentColor" />
    </svg>
  );
}

interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'w-8 h-8' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M18 2.5L31.5 8.2V17.6C31.5 25.4 25.7 31.4 18 33.5C10.3 31.4 4.5 25.4 4.5 17.6V8.2L18 2.5Z"
        fill="url(#anajakShieldGrad)"
        stroke="url(#anajakGoldStroke)"
        strokeWidth="1.5"
      />
      <path
        d="M18 8.5L24.5 24.5H21.2L19.8 20.8H16.2L14.8 24.5H11.5L18 8.5ZM18 14.1L16.9 17.8H19.1L18 14.1Z"
        fill="#FEF3C7"
      />
      <defs>
        <linearGradient
          id="anajakShieldGrad"
          x1="4.5"
          y1="2.5"
          x2="31.5"
          y2="33.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#DC2626" />
          <stop offset="0.65" stopColor="#991B1B" />
          <stop offset="1" stopColor="#450A0A" />
        </linearGradient>
        <linearGradient
          id="anajakGoldStroke"
          x1="4.5"
          y1="2.5"
          x2="31.5"
          y2="33.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FDE047" />
          <stop offset="0.5" stopColor="#EAB308" />
          <stop offset="1" stopColor="#B45309" />
        </linearGradient>
      </defs>
    </svg>
  );
}

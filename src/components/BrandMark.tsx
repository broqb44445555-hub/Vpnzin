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
        fill="url(#sopheakShieldGrad)"
        stroke="url(#sopheakGoldStroke)"
        strokeWidth="1.5"
      />
      <path
        d="M22.5 13C22.5 11.2 20.6 10 18 10C15.3 10 13.5 11.3 13.5 13.2C13.5 15.2 15.2 16.1 18.2 16.9C21.3 17.7 23 18.8 23 21.2C23 23.4 20.9 25 18 25C15.1 25 13.2 23.6 13 21.6"
        stroke="#FEF3C7"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient
          id="sopheakShieldGrad"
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
          id="sopheakGoldStroke"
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

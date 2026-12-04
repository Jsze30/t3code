import type { SVGProps } from "react";

// Jason's fork: draws J4 (Montserrat Bold, like upstream's T3) instead of T3.
export function T3Wordmark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} viewBox="0 0 99.03 56.94" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M18.28 56.94Q12.58 56.94 7.83 54.85Q3.08 52.75 0 48.77L7.21 40.19Q9.50 43.20 12.07 44.75Q14.64 46.29 17.64 46.29Q25.55 46.29 25.55 37.02L25.55 10.43L5.89 10.43L5.89 0L38.45 0L38.45 36.28Q38.45 46.69 33.30 51.82Q28.16 56.94 18.28 56.94ZM47.07 44.23L47.07 35.56L73.49 0L87.10 0L61.28 35.56L54.94 33.64L99.03 33.64L99.03 44.23ZM77.27 56L77.27 44.23L77.64 33.64L77.64 23.20L89.90 23.20L89.90 56Z"
        fill="currentColor"
      />
    </svg>
  );
}

import React from "react";

import { classNames } from "utils/classNames";
import styles from "./Logo.module.scss";

type Props = {
  isSinging?: boolean;
  className?: string;
};

// The same bird as public/favicon.svg, cropped and without the background.
// Its lines are a bit thicker here, since they would be too thin at this size.
// The legs reach past the bottom of the logo, down to the page below the
// header, and end hidden under its edge. Their length depends on the
// header's padding
export const Logo: React.FC<Props> = ({ isSinging, className }) => {
  // Singing widens the logo to make room for the notes
  const viewBox = isSinging ? "18 46 942 538" : "18 46 594 538";

  return (
    <svg
      className={classNames(styles.logo, className)}
      viewBox={viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth="20"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M430 172H430.288" />
      <path d="M68.18 487.884H315C375.894 487.884 434.293 463.689 477.352 420.623C520.41 377.557 544.6 319.146 544.6 258.241V172.125C544.665 147.665 536.918 123.824 522.489 104.076C508.061 84.327 487.704 69.7029 464.385 62.3343C441.066 54.9656 416.003 55.2375 392.85 63.1103C369.696 70.9831 349.661 86.0454 335.664 106.102L28 545.295" />
      <path d="M544.6 172.125L602 186.477L544.6 200.83" />
      <path d="M257.6 487.884V666" />
      <path d="M372.4 480.708V666" />
      <path d="M171.5 487.884C206.89 487.882 241.421 476.974 270.392 456.644C299.364 436.314 321.369 407.55 333.413 374.266C345.457 340.981 346.955 304.794 337.703 270.628C328.452 236.461 308.9 205.976 281.708 183.32" />
      {isSinging && (
        // The notes from the old Open Graph image, with thinner lines than the bird
        <g strokeWidth="15">
          <circle cx="701.5" cy="190.5" r="20.5" />
          <circle cx="784.5" cy="176.5" r="20.5" />
          <path d="M722 190.5V100.2L805 86.7V176.5" />
          <circle cx="893.5" cy="213.5" r="20.5" />
          <path d="M914 213.5V132L947.5 150" />
        </g>
      )}
    </svg>
  );
};

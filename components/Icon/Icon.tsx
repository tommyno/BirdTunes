import React from "react";

import { classNames } from "utils/classNames";
import styles from "./Icon.module.scss";

// Drawn on a 24x24 grid. Outlines by default, solid shapes set their own fill.
// Inlined instead of separate files, so they follow the text color
const icons = {
  arrowLeft: <path d="M19 12H5M11 6l-6 6 6 6" />,
  arrowUp: <path d="M12 19V5M6 11l6-6 6 6" />,
  arrowUpRight: <path d="M7 17 17 7M9 7h8v8" />,
  camera: (
    <>
      <path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h3L9 4.5h6L16.5 7h3A1.5 1.5 0 0 1 21 8.5v10a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  chevronDown: <path d="m6 9 6 6 6-6" />,
  close: <path d="M18 6 6 18M6 6l12 12" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18" />
    </>
  ),
  pause: (
    <path
      d="M7 5h2.5v14H7zM14.5 5H17v14h-2.5z"
      fill="currentColor"
      strokeWidth="1.5"
    />
  ),
  pin: (
    <>
      <path d="M12 21.5C10 18.5 4.5 14.5 4.5 9.5a7.5 7.5 0 0 1 15 0c0 5-5.5 9-7.5 12Z" />
      <circle cx="12" cy="9.5" r="1.5" fill="currentColor" />
    </>
  ),
  play: <path d="M8 5.5v13L18.5 12z" fill="currentColor" />,
  refresh: <path d="M20 12a8 8 0 1 1-2.5-5.8L20 8.5M20 3.5v5h-5" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  share: <path d="M8 10H5v11h14V10h-3M12 15V3M8 7l4-4 4 4" />,
  sound: <path d="M4 10v4M8 6v12M12 9v6M16 4v16M20 10v4" />,
  star: (
    <path d="m12 3 2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2l-5.6 3.1 1.2-6.3L3 9.6l6.3-.8z" />
  ),
};

type IconName = keyof typeof icons;

type Props = {
  name: IconName;
  className?: string;
};

// Decorative: name the button or link around it instead
export const Icon: React.FC<Props> = ({ name, className }) => {
  return (
    <svg
      className={classNames(styles.icon, className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  );
};

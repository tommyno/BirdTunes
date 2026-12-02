import React, { useLayoutEffect, useRef } from "react";

import { classNames } from "utils/classNames";
import styles from "./Tabs.module.scss";

const SLIDE_DURATION_MS = 250;

type Option = {
  value: string;
  label: string;
};

type Props = {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
};

// Choices on a long line, where one is always chosen
export const Tabs: React.FC<Props> = ({ options, value, onChange }) => {
  const lineRef = useRef<HTMLSpanElement>(null);
  // Where the line was when another tab was clicked
  const previousLineRef = useRef<DOMRect | null>(null);

  const handleClick = (newValue: string) => {
    if (newValue === value) return;

    previousLineRef.current = lineRef.current?.getBoundingClientRect() ?? null;
    onChange(newValue);
  };

  // The line is already under the new tab here, so slide it there from where
  // it was
  useLayoutEffect(() => {
    const line = lineRef.current;
    const previousLine = previousLineRef.current;
    previousLineRef.current = null;

    if (!line || !previousLine) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const { left, width } = line.getBoundingClientRect();
    const distance = previousLine.left - left;
    const scale = previousLine.width / width;

    line.animate(
      [
        { transform: `translateX(${distance}px) scaleX(${scale})` },
        { transform: "none" },
      ],
      { duration: SLIDE_DURATION_MS, easing: "ease-out" }
    );
  }, [value]);

  return (
    <div className={styles.wrap} role="group">
      {options.map((option) => {
        const isSelected = option.value === value;

        return (
          <button
            key={option.value}
            type="button"
            className={classNames(styles.tab, isSelected && styles["-selected"])}
            aria-pressed={isSelected}
            onClick={() => handleClick(option.value)}
          >
            {option.label}
            {isSelected && <span ref={lineRef} className={styles.line} />}
          </button>
        );
      })}
    </div>
  );
};

import React from "react";

import { classNames } from "utils/classNames";
import styles from "./Segmented.module.scss";

type Option = {
  value: string;
  label: string;
};

type Props = {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
};

// A few choices side by side, where one is always chosen
export const Segmented: React.FC<Props> = ({ options, value, onChange }) => {
  return (
    <div className={styles.wrap} role="group">
      {options.map((option) => {
        const isSelected = option.value === value;

        return (
          <button
            key={option.value}
            type="button"
            className={classNames(
              styles.option,
              isSelected && styles["-selected"]
            )}
            aria-pressed={isSelected}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
};

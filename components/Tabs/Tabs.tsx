import React from "react";

import { classNames } from "utils/classNames";
import styles from "./Tabs.module.scss";

type Option = {
  value: string;
  label: string;
};

type Props = {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
};

// Raised tabs, where one is always chosen and sits in front
export const Tabs: React.FC<Props> = ({ options, value, onChange }) => {
  const handleClick = (newValue: string) => {
    if (newValue === value) return;

    onChange(newValue);
  };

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
          </button>
        );
      })}
    </div>
  );
};

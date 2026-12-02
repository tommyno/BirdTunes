import React from "react";

import { useTranslation } from "hooks/useTranslation";
import { Segmented } from "components/Segmented";
import styles from "./StationFilter.module.scss";

type Props = {
  showOnlyActive: boolean;
  onChange: (showOnlyActive: boolean) => void;
};

export const StationFilter: React.FC<Props> = ({ showOnlyActive, onChange }) => {
  const { t } = useTranslation();

  const options = [
    { value: "all", label: t("allStations") },
    { value: "active", label: t("activeStations") },
  ];

  return (
    <div className={styles.wrap}>
      <Segmented
        options={options}
        value={showOnlyActive ? "active" : "all"}
        onChange={(value) => onChange(value === "active")}
      />
    </div>
  );
};

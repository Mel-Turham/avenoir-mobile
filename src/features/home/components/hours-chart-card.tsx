import { useState } from "react";

import {
  type HatchedBar,
  HatchedBarChart,
} from "@/shared/components/molecules/hatched-bar-chart";
import { SelectMenu } from "@/shared/components/molecules/select-menu";
import { spacing } from "@/shared/theme";

import { formatHours } from "../helpers/day";
import { HomeCard } from "./home-card";

type Period = "week" | "month";

type HoursChartCardProps = {
  week: HatchedBar[];
  month: HatchedBar[];
};

export function HoursChartCard({ week, month }: HoursChartCardProps) {
  const [period, setPeriod] = useState<Period>("week");

  return (
    <HomeCard
      title="Temps planifié"
      gap={spacing[4]}
      accessory={
        <SelectMenu
          accessibilityLabel="Période du graphique"
          value={period}
          onChange={setPeriod}
          options={[
            { value: "week", label: "Semaine" },
            { value: "month", label: "Mois" },
          ]}
        />
      }
    >
      <HatchedBarChart
        key={period}
        bars={period === "week" ? week : month}
        step={period === "week" ? 2 : 10}
        formatTick={(value) => (value === 0 ? "0" : `${value} h`)}
        formatValue={formatHours}
      />
    </HomeCard>
  );
}

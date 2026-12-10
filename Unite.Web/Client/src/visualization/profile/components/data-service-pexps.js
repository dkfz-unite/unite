import { colors } from "quasar";
import dataService from "./data-service";

// Values in the "intensity" array of a protein expression entry.
export const intensityValues = [
  { name: "Raw", color: "grey-9" },
  { name: "Log2", color: "indigo-4" }
];

function getExpressionText(entry) {
  let tooltip = "";

  if (entry.e) {
    tooltip += `Protein: ${entry.e.protein}<br>`;
    tooltip += `Gene: ${entry.e.gene}<br>`;
  }

  tooltip += `Raw: ${entry.intensity[0].toLocaleString()}<br>`;
  tooltip += `Log2(Raw + 1): ${entry.intensity[1]}<br>`;

  return tooltip;
};

export function getSeries(entries, number, x, y) {
  const value = intensityValues[number];
  const items = entries?.filter(entry => entry.intensity[number] > 0) || [];

  return {
    name: value.name,
    type: "scatter",
    mode: "lines",
    x: items.map(entry => entry.r[0]),
    y: items.map(entry => entry.intensity[number]),
    opacity: 0.5,
    line: {
      color: colors.getPaletteColor(value.color),
      width: 1,
    },
    hoverinfo: "text",
    hovertext: items.map(entry => getExpressionText(entry)),
    hoverlabel: dataService.hoverLabelStyle,
    xaxis: x,
    yaxis: y
  };
};

export default {
  getSeries
};

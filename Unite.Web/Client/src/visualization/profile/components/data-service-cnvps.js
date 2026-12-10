import { colors } from "quasar";
import dataService from "./data-service";
import { getLabel } from "@/_shared/helpers/enum-helpers";
import CnvType from "@/domain/omics/variants/cnvs/models/enums/cnv-type";

// Default of the CNV profile analysis' event threshold.
export const defaultThreshold = 0.8;

// Same rule as the CNV profile analysis: gain or loss above the threshold, otherwise neutral.
function getType(entry, threshold) {
  return entry.e.gain > threshold ? "Gain"
       : entry.e.loss > threshold ? "Loss"
       : "Neutral";
};

function getCnvpColor(type) {
  return type == "Gain" ? colors.getPaletteColor("green-4")
       : type == "Loss" ? colors.getPaletteColor("red-4")
       : colors.getPaletteColor("grey-4");
};

function getCnvpText(entry, type) {
  let tooltip = "";
  tooltip += `CNV profile: ${entry.e.arm}<br>`;
  tooltip += `Type: ${getLabel(type, CnvType.values)}<br>`;
  tooltip += `Gain: ${(entry.e.gain * 100).toFixed(1)}%<br>`;
  tooltip += `Loss: ${(entry.e.loss * 100).toFixed(1)}%<br>`;
  tooltip += `Neutral: ${(entry.e.neutral * 100).toFixed(1)}%<br>`;
  return tooltip;
};

// One bar per chromosome arm; shown in the CNV track when the specimen has no CNVs.
// Arms the profile does not cover almost completely are not returned and stay blank.
export function getSeries(entries, threshold, x, y) {
  const getColor = (entry) => getCnvpColor(getType(entry, threshold));
  const getText = (entry) => getCnvpText(entry, getType(entry, threshold));

  // Spaces after name are added to align with genes track
  return dataService.getRangeSeries(entries, "CNVps  ", x, y, getColor, getText);
};

export default {
  defaultThreshold,
  getSeries
};

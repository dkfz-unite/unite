import { colors } from "quasar";
import dataService from "./data-service";

function getProteinColor(entry) {
  return colors.getPaletteColor("indigo-3");
};

function getProteinText(entry) {
  let tooltip = "";
  tooltip += `Protein: ${entry.e.accession}<br>`;
  tooltip += `Ensembl ID: ${entry.e.stableId}<br>`;
  tooltip += `Gene: ${entry.e.gene}<br>`;
  tooltip += `Location: ${entry.e.position}<br>`;
  tooltip += `Strand: ${entry.e.strand ? "+" : "-"}<br>`;
  tooltip += `Length (aa): ${(entry.e.length).toLocaleString()}<br>`;
  return tooltip;
};

export function getScales(y, domain) {
  return dataService.getRangeScale(null, y, domain);
};

// One protein per gene: the protein of the gene's canonical transcript, otherwise the first one.
export function getSeries(entries, x, y) {
  return dataService.getRangeSeries(entries, "Proteins", x, y, getProteinColor, getProteinText);
};

export default {
  getScales,
  getSeries
};

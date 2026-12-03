const specimenGroups = ["material", "line", "organoid", "xenograft"];
const variantGroups = ["sm", "cnv", "sv"];
const navigationFields = ["id", "referenceId"];
const availabilityFields = ["hasExp", "hasExpSc", "hasSms", "hasCnvs", "hasCnvps", "hasSvs", "hasMeth", "hasProt"];
const variantAvailabilityFields = ["hasSms", "hasCnvs", "hasCnvps", "hasSvs"];
const specimenDomains = { materials: "material", lines: "line", organoids: "organoid", xenografts: "xenograft" };
const variantDomains = { sm: "sm", sms: "sm", cnv: "cnv", cnvs: "cnv", sv: "sv", svs: "sv" };

const filterNames = {
  cellsCultureType: "cultureType",
  dssSelective: "dssS",
  gCimpMethylation: "gcimpMethylation",
  tumorSubclass: "tumorSubClass"
};

export function toSearchCriteria(domain, filters) {
  const [collection, subtype] = domain.toLowerCase().split("/");
  const criteria = {};
  if (filters?.from != null) criteria.from = filters.from;
  if (filters?.size != null) criteria.size = filters.size;
  if (filters?.query) criteria.term = filters.query;
  if (!filters) return criteria;

  if (collection === "cnvprofiles") {
    setGroup(criteria, "cnvProfile", readGroup(filters.cnvProfile));
    return criteria;
  }

  const donor = readGroup(filters.donor);
  const { nav: donorNav, base: donorBase } = split(donor, navigationFields);
  if (collection === "donors") {
    setGroup(criteria, "base", donorBase);
    setGroup(criteria, "nav", donorNav);
    setGroup(criteria, "data", readGroup(filters.donor, availabilityFields));
  } else {
    const relatedDonor = {};
    setGroup(relatedDonor, "base", donorBase);
    setGroup(relatedDonor, "nav", donorNav);
    setGroup(criteria, "donor", relatedDonor);
  }

  const isImage = ["images", "mrs", "cts"].includes(collection);
  const specimenType = collection === "specimens" ? subtype : specimenDomains[collection];
  const isSpecimen = collection === "specimens" || specimenType != null;
  const mr = readGroup(filters.mr);
  if (isImage) {
    const { nav, base } = split(mr, navigationFields);
    setGroup(criteria, "nav", nav);
    setGroup(criteria, "mr", base);
    if (collection !== "cts" && subtype?.toLowerCase() !== "ct") {
      setGroup(criteria, "data", readGroup(filters.mr, availabilityFields));
    }
  } else {
    setGroup(criteria, "mr", mr);
  }

  for (const group of isImage ? ["material"] : specimenGroups) {
    const specimen = readGroup(filters[group]);
    if (group === "material") {
      delete specimen.intervention;
      delete specimen.drug;
      delete specimen.dss;
      delete specimen.dssS;
    }
    if (isSpecimen && group === specimenType) {
      const { nav, base } = split(specimen, navigationFields);
      setGroup(criteria, "nav", nav);
      setGroup(criteria, group, base);
      setGroup(criteria, "data", readGroup(filters[group], availabilityFields));
    } else {
      setGroup(criteria, group, specimen);
    }
  }

  if (collection === "projects") {
    setGroup(criteria, "nav", readGroup(filters.project));
    setGroup(criteria, "data", readGroup(filters.project, availabilityFields));
  }

  for (const group of ["gene", "protein"]) {
    const { expression, ...fields } = readGroup(filters[group]);
    const { base, nav } = split(fields, ["id"]);
    if (collection === `${group}s`) {
      setGroup(criteria, "base", base);
      setGroup(criteria, "nav", nav);
      setGroup(criteria, "data", readGroup(filters[group], variantAvailabilityFields));
    } else {
      const related = {};
      setGroup(related, "base", base);
      setGroup(related, "nav", nav);
      if (expression && collection !== "genes" && collection !== "proteins") {
        related.expression = expression;
      }
      setGroup(criteria, group, related);
    }
  }

  const variant = variantDomains[collection];
  for (const group of variant ? [variant] : variantGroups) {
    setGroup(criteria, group, readGroup(filters[group]));
  }
  if (!variant && collection !== "projects") {
    setGroup(criteria, "cnvProfile", readGroup(filters.cnvProfile));
  }

  return criteria;
}

function split(fields, navKeys) {
  const nav = {};
  const base = { ...fields };
  for (const key of navKeys) {
    if (key in base) {
      nav[key] = base[key];
      delete base[key];
    }
  }
  return { nav, base };
}

function readGroup(group, names) {
  const result = {};
  for (const [name, criterion] of Object.entries(group || {})) {
    const included = names ? names.includes(name) : !name.startsWith("has");
    if (!included || !criterion) continue;
    const field = typeof criterion.toJSON === "function" ? criterion.toJSON() : criterion;
    if (field?.value != null) {
      result[filterNames[name] || name] = field;
    }
  }
  return result;
}

function setGroup(criteria, name, value) {
  if (Object.keys(value).length) {
    criteria[name] = value;
  }
}

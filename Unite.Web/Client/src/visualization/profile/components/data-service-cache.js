// Increase when the profile response changes, so profiles cached by an older portal are not shown.
const version = 2;

function shouldCache(criteria) {
  return !criteria.startChr && !criteria.start && !criteria.endChr && !criteria.end;
}

function getKey(sampleId, criteria) {
  return `SP${sampleId}-PROFILE-V${version}`;
}

function isProfileKey(key) {
  return key.startsWith("SP") && key.includes("-PROFILE");
}

function removeOutdated() {
  Object.keys(localStorage)
    .filter(key => isProfileKey(key) && !key.endsWith(`-V${version}`))
    .forEach(key => localStorage.removeItem(key));
}

export function read(sampleId, criteria) {
  if (!shouldCache(criteria)) return null;
  var key = getKey(sampleId, criteria);
  var cache = localStorage.getItem(key);
  return JSON.parse(cache);
}

export function write(sampleId, criteria, data) {
  if (!shouldCache(criteria)) return;
  removeOutdated();
  var key = getKey(sampleId, criteria);
  var cache = JSON.stringify(data);
  localStorage.setItem(key, cache);
}

export function clear() {
  Object.keys(localStorage)
    .filter(key => isProfileKey(key))
    .forEach(key => localStorage.removeItem(key));
}

export default {
  read,
  write,
  clear
}

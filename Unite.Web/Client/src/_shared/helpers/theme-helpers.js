import { Dark } from "quasar";

// Theme modes: "auto" follows the system setting (prefers-color-scheme), "light" and "dark" are manual choices.
export const modes = ["auto", "light", "dark"];

export function get() {
    const mode = localStorage.getItem('theme');
    return modes.includes(mode) ? mode : "auto";
}

export function set(mode) {
    if (mode === "auto") {
        localStorage.removeItem('theme');
    } else {
        localStorage.setItem('theme', mode);
    }

    apply(mode);
}

export function apply(mode = get()) {
    Dark.set(toDark(mode));
}

// Value for Quasar's Dark plugin and the "dark" config option.
export function toDark(mode = get()) {
    return mode === "auto" ? "auto" : mode === "dark";
}

export default {
    modes,
    get,
    set,
    apply,
    toDark
}

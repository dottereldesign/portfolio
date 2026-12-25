export const normaliseTheme = (theme) => (theme === "dark" ? "dark" : "light");

export const getNextTheme = (theme) => (normaliseTheme(theme) === "dark" ? "light" : "dark");

export const getThemeColour = (theme) => (normaliseTheme(theme) === "dark" ? "#090a09" : "#f8f5ee");

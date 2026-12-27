export const registrationDefaults = {
  registrationStart: "2026-12-09T00:00",
  registrationEnd: "2027-01-23T09:00",
};

export const receiptLimit = 3 * 1024 * 1024;
export const receiptTypes = ["image/jpeg", "image/png", "image/webp"];

export function registrationWindow(config, now = Date.now()) {
  const settings = { ...registrationDefaults, ...config };
  if (settings.registrationMode === "closed") return "closed";
  if (settings.registrationMode === "open") return "open";
  if (now < Date.parse(settings.registrationStart + "+05:30")) return "preview";
  return now <= Date.parse(settings.registrationEnd + "+05:30") &&
    Number.isFinite(Date.parse(settings.registrationStart + "+05:30")) ? "open" : "closed";
}

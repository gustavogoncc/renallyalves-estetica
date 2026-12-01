/**
 * Read-only availability endpoint for the Renally landing page.
 * Configure this project in the America/Fortaleza time zone before deployment.
 * This script returns free start times only; it never exposes event details or
 * creates/holds appointments. Renally confirms every request in WhatsApp.
 */
const SETTINGS = Object.freeze({
  timeZone: "America/Fortaleza",
  openingHour: 9,
  closingHour: 18,
  slotStepMinutes: 30,
  maxRangeDays: 62,
  maxDurationMinutes: 360,
});

function authorizeCalendarAccess_() {
  // Run once from the editor while signed into the account whose default
  // calendar should power availability. This only requests read access.
  return CalendarApp.getDefaultCalendar().getName();
}

function doGet(event) {
  const callback = String(event?.parameter?.callback || "");
  if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(callback)) {
    return ContentService.createTextOutput("Invalid callback").setMimeType(ContentService.MimeType.TEXT);
  }

  let payload;
  try {
    const from = String(event.parameter.from || "");
    const to = String(event.parameter.to || "");
    const duration = Number(event.parameter.duration);
    payload = { slots: findAvailableSlots_(from, to, duration) };
  } catch (error) {
    payload = { error: "availability_unavailable", slots: [] };
  }

  return ContentService
    .createTextOutput(`${callback}(${JSON.stringify(payload)});`)
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}

function findAvailableSlots_(fromValue, toValue, durationMinutes) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fromValue) || !/^\d{4}-\d{2}-\d{2}$/.test(toValue)) {
    throw new Error("Invalid date range.");
  }
  if (!Number.isInteger(durationMinutes) || durationMinutes < 30 || durationMinutes > SETTINGS.maxDurationMinutes) {
    throw new Error("Invalid appointment duration.");
  }

  const firstDay = parseDate_(fromValue);
  const lastDay = parseDate_(toValue);
  const dayCount = Math.floor((lastDay.getTime() - firstDay.getTime()) / 86400000) + 1;
  if (dayCount < 1 || dayCount > SETTINGS.maxRangeDays) throw new Error("Date range is too large.");

  const searchStart = new Date(firstDay);
  searchStart.setHours(SETTINGS.openingHour, 0, 0, 0);
  const searchEnd = new Date(lastDay);
  searchEnd.setHours(SETTINGS.closingHour, 0, 0, 0);
  const events = CalendarApp.getDefaultCalendar().getEvents(searchStart, searchEnd);
  const busy = events
    .filter((item) => item.getTransparency() !== CalendarApp.EventTransparency.TRANSPARENT)
    .map((item) => ({ start: item.getStartTime().getTime(), end: item.getEndTime().getTime() }));

  const now = Date.now();
  const slots = [];
  for (let offset = 0; offset < dayCount; offset += 1) {
    const day = new Date(firstDay);
    day.setDate(firstDay.getDate() + offset);
    if (day.getDay() === 0) continue; // Closed Sundays.

    const date = Utilities.formatDate(day, SETTINGS.timeZone, "yyyy-MM-dd");
    const opening = SETTINGS.openingHour * 60;
    const closing = SETTINGS.closingHour * 60;
    for (let minute = opening; minute + durationMinutes <= closing; minute += SETTINGS.slotStepMinutes) {
      const start = new Date(day);
      start.setHours(Math.floor(minute / 60), minute % 60, 0, 0);
      const end = new Date(start.getTime() + durationMinutes * 60000);
      const startTime = start.getTime();
      const endTime = end.getTime();
      if (startTime <= now) continue;
      if (busy.some((period) => period.start < endTime && period.end > startTime)) continue;
      slots.push({
        date: date,
        time: Utilities.formatDate(start, SETTINGS.timeZone, "HH:mm"),
      });
    }
  }
  return slots;
}

function parseDate_(value) {
  const parts = value.split("-").map(Number);
  const parsed = new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0, 0);
  if (Utilities.formatDate(parsed, SETTINGS.timeZone, "yyyy-MM-dd") !== value) throw new Error("Invalid calendar date.");
  return parsed;
}

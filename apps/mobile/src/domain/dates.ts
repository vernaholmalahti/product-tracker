import type { DatePrecision } from "./types.ts";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Event dates come from the API as "YYYY-MM-DD" with no time or timezone.
// We split the text ourselves instead of using new Date(), which would treat it as
// UTC midnight and could show the previous day in timezones behind UTC.
export function formatEventDate(date: string, precision: DatePrecision): string {
  const [year, month, day] = date.split("-").map(Number);
  const monthName = MONTHS[(month ?? 1) - 1] ?? "";
  if (precision === "MONTH") {
    return `${monthName} ${year}`; // "Sep 2022" – never an invented day
  }
  return `${day} ${monthName} ${year}`; // "29 Oct 2021"
}

// "Last checked" is a real timestamp, so here the user's local date is correct.
export function formatCheckedDate(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

// When an offline copy was saved, in the user's own time: "3 Dec, 14:05".
export function formatSavedAt(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  const time = `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
  return `${date.getDate()} ${MONTHS[date.getMonth()]}, ${time}`;
}

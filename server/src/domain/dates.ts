// Dates in the database are date-only (@db.Date). Send them as "YYYY-MM-DD"
// instead of "2022-09-01T00:00:00.000Z" so the app never shows a fake time or timezone shift.
export function toDateString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

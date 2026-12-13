export function localDay(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export function validDay(day: unknown): day is string {
  if (typeof day !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const date = new Date(`${day}T12:00:00Z`);
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === day
  );
}
// Calendar arithmetic avoids 24-hour durations across daylight-saving changes.
export function addDays(day: string, count: number): string {
  if (!validDay(day) || !Number.isInteger(count))
    throw new Error("Некоректна дата");
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}
export function displayDay(day: string): string {
  return new Date(`${day}T12:00:00`).toLocaleDateString("uk-UA", {
    day: "numeric",
    month: "long",
  });
}

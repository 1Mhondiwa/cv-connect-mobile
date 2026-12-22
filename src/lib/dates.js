// A date as local time in text: 2026-12-24, or 2026-12-24T10:30 with its time
export const toLocalValue = (date, hasTime) =>
  new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, hasTime ? 16 : 10);

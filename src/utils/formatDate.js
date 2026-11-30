// Turns a database date like "2026-11-25" into "25 November 2026".
// Returns an empty string when there is no date.
export function formatDate(dateString) {
  if (!dateString) return '';
  // Adding a time avoids the date shifting by one day in some time zones.
  const date = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
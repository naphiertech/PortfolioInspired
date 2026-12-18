/**
 * Determines whether the December seasonal theme (falling pixel snow,
 * snowdrifts across sections/boxes, and the interactive pixel Christmas tree)
 * should be active.
 *
 * Returns `true` throughout December (month index 11) or when
 * `NEXT_PUBLIC_FORCE_DECEMBER="true"` is set for testing.
 */
export function isDecemberSeason(date: Date = new Date()): boolean {
  if (process.env.NEXT_PUBLIC_FORCE_DECEMBER === "true") {
    return true;
  }
  return date.getMonth() === 11;
}

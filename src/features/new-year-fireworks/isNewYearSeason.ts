/**
 * Determines whether the New Year fireworks background should be active.
 *
 * Active from December 29 through January 3 in the visitor's local calendar,
 * or explicitly controlled via `NEXT_PUBLIC_FORCE_NEW_YEAR` ("true" | "false").
 */
export function isNewYearSeason(date: Date = new Date()): boolean {
  const override = process.env.NEXT_PUBLIC_FORCE_NEW_YEAR;
  if (override === "true") return true;
  if (override === "false") return false;

  const month = date.getMonth(); // 0 = Jan, 11 = Dec
  const day = date.getDate();

  return (month === 11 && day >= 29) || (month === 0 && day <= 3);
}

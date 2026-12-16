/** Lightweight class name joiner with zero runtime dependencies. */
export function cn(
  ...values: Array<string | number | false | null | undefined>
): string {
  return values.filter((v): v is string | number => Boolean(v) || v === 0).join(" ");
}

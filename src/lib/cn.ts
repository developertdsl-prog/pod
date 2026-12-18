/** Join class names, skipping falsy values. */
export function cn(...classes: Array<string | false | 0 | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

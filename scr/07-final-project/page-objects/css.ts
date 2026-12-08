export function cssStringLiteral(value: string): string {
  // Escape dynamic values before using them in a quoted CSS attribute selector.
  return `"${value
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\a ')
    .replace(/\r/g, '\\d ')
    .replace(/\f/g, '\\c ')}"`;
}

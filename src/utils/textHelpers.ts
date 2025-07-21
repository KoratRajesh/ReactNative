/**
 * Ensures that fontSize is always a positive number
 * @param fontSize - The fontSize value to validate
 * @param fallback - The fallback value if fontSize is invalid (default: 14)
 * @returns A valid positive fontSize
 */
export const ensurePositiveFontSize = (
  fontSize: number | undefined,
  fallback: number = 14
): number => {
  if (
    fontSize === undefined ||
    fontSize === null ||
    fontSize <= 0 ||
    isNaN(fontSize)
  ) {
    return fallback;
  }
  return fontSize;
};

/**
 * Safely gets fontSize from style object with validation
 * @param style - The style object that may contain fontSize
 * @param fallback - The fallback value if fontSize is invalid
 * @returns A valid positive fontSize
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getSafeFontSize = (style: any, fallback: number = 14): number => {
  return ensurePositiveFontSize(style?.fontSize, fallback);
};

export const getSafeEmoji = (emoji: string) => {
  const __emoji = parseInt(emoji.includes('0x') ? emoji : '0x' + emoji);
  if (isNaN(__emoji)) {
    return emoji;
  }
  return String.fromCodePoint(__emoji);
};

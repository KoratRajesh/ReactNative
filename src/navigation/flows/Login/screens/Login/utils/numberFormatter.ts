/**
 * @description Converts a string to "XXX-XXX-XXXX" format.
 *
 * @example Input: "01234" -> Output: "012-34"
 * @example Input: "01234567" -> Output: "012-345-67"
 */
const getFormattedNumberString = (input: string) => {
  let formattedString = input;

  /**
   * When encountered with a string of 4 or more characters, check if "dash" (-) is
   * present after the first three characters. Put the dash after the first three
   * characters if not present.
   */
  if (formattedString.length > 3 && formattedString.charAt(3) !== '-') {
    const prefix = formattedString.slice(0, 3);
    const suffix = formattedString.slice(3);

    formattedString = `${prefix}-${suffix}`;
  }

  /**
   * When encountered with a pre-formatted string of 8 or more characters, check if second
   * dash is present at the 8th position. Add dash to it if absent.
   */
  if (formattedString.length > 7 && formattedString.charAt(7) !== '-') {
    const prefix = formattedString.slice(0, 7);
    const suffix = formattedString.slice(7);

    formattedString = `${prefix}-${suffix}`;
  }

  return formattedString;
};

/**
 * @description
 * Converts a string of the format "XXX-XXX-XXXX" to plain string "XXXXXXXXXX".
 *
 * @example Input: "012-34" -> Output: "01234"
 * @example Input: "012-345-67" -> Output: "01234567"
 * @example Input: "012-345-6789" -> Output: "0123456789"
 */
const getPlainNumberString = (formattedString: string) => {
  let plainString = formattedString;

  if (plainString.length > 8 && plainString.charAt(7) === '-') {
    const prefix = plainString.slice(0, 7);
    const suffix = plainString.slice(8);

    plainString = `${prefix}${suffix}`;
  }

  if (plainString.length > 4 && plainString.charAt(3) === '-') {
    const prefix = plainString.slice(0, 3);
    const suffix = plainString.slice(4);

    plainString = `${prefix}${suffix}`;
  }

  return plainString;
};

export { getFormattedNumberString, getPlainNumberString };

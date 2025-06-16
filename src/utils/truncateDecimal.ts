/** @see {@link https://stackoverflow.com/a/9232092} */
const truncateDecimal = (num: number, digits: number) => {
  const numS = num.toString();
  const decPos = numS.indexOf('.');
  const substrLength = decPos == -1 ? numS.length : 1 + decPos + digits;
  const trimmedResult = parseFloat(numS.substring(0, substrLength));
  const finalResult = isNaN(trimmedResult) ? 0 : trimmedResult;

  return finalResult;
};

export default truncateDecimal;

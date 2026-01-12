const formatNumber = (num: string): string => {
  if (parseInt(num) < 10) {
    return num.padStart(2, '0');
  }
  /* TODO: Currently, error message is shown for correcting the date if the following scenario occurs. If that has to change, use this check to correct the date */

  // if (year.length === 4) {
  //   const lastDate = new Date(parseInt(year), parseInt(month), 0).getDate();
  //   if (parseInt(num) > lastDate) {
  //     return lastDate.toString();
  //   }
  // }
  return num;
};
export default formatNumber;

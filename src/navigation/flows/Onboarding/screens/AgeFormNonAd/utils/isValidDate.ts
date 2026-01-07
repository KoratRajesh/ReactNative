const isValidDate = (day: string, month: string, year: string): boolean => {
  const format = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/;

  if (format.test(day) || format.test(month) || format.test(year)) return false;

  const parsedDay = parseInt(day, 10);
  const parsedMonth = parseInt(month, 10);
  const parsedYear = parseInt(year, 10);

  if (
    isNaN(parsedDay) ||
    isNaN(parsedMonth) ||
    isNaN(parsedYear) ||
    parsedMonth < 1 ||
    parsedMonth > 12 ||
    parsedDay < 1
  ) {
    return false;
  }

  const maxDaysInMonth = new Date(parsedYear, parsedMonth, 0).getDate();

  return parsedDay <= maxDaysInMonth;
};
export default isValidDate;

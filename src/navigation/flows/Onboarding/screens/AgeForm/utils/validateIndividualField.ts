export const validateDay = (
  day: string,
  month: string,
  year: string
): boolean => {
  // Don't validate if day is not completed
  if (day.length !== 2) return true;

  const parsedDay = parseInt(day, 10);

  // Check if day is a valid number
  if (isNaN(parsedDay) || parsedDay < 1) {
    return false;
  }

  // If month and year are complete, check against max days in that month
  if (month.length === 2 && year.length === 4) {
    const parsedMonth = parseInt(month, 10);
    const parsedYear = parseInt(year, 10);

    if (!isNaN(parsedMonth) && !isNaN(parsedYear)) {
      const maxDaysInMonth = new Date(parsedYear, parsedMonth, 0).getDate();
      return parsedDay <= maxDaysInMonth;
    }
  }

  // Otherwise just check if it's a reasonable day (1-31)
  return parsedDay <= 31;
};

export const validateMonth = (month: string): boolean => {
  // Don't validate if month is not completed
  if (month.length !== 2) return true;

  const parsedMonth = parseInt(month, 10);

  // Check if month is a valid number between 1 and 12
  if (isNaN(parsedMonth) || parsedMonth < 1 || parsedMonth > 12) {
    return false;
  }

  return true;
};

export const validateYear = (year: string): boolean => {
  // Don't validate if year is not completed
  if (year.length !== 4) return true;

  const parsedYear = parseInt(year, 10);

  // Check if year is a valid number
  if (isNaN(parsedYear)) {
    return false;
  }

  // Check if year is in a reasonable range (e.g., 1900 to current year + 1)
  const currentYear = new Date().getFullYear();
  if (parsedYear < 1900 || parsedYear > currentYear + 1) {
    return false;
  }

  return true;
};

const MS_PER_DAY = 24 * 60 * 60 * 1000; // Number of milliseconds in a day

const isWithinLast24Hours = (date: number): boolean => {
  const now = Date.now();
  return now - date < MS_PER_DAY;
};

const isWithinLastWeek = (date: number): boolean => {
  const now = Date.now();
  return now - date < 7 * MS_PER_DAY && !isWithinLast24Hours(date);
};

const isWithinLast30Days = (date: number): boolean => {
  const now = Date.now();
  return (
    now - date < 30 * MS_PER_DAY &&
    !isWithinLastWeek(date) &&
    !isWithinLast24Hours(date)
  );
};

const isWithinSameTimeFrame = (date1: number, date2: number): boolean => {
  if (isWithinLast24Hours(date1) && isWithinLast24Hours(date2)) return true;
  if (isWithinLastWeek(date1) && isWithinLastWeek(date2)) return true;
  if (isWithinLast30Days(date1) && isWithinLast30Days(date2)) return true;
  return false;
};

export {
  isWithinLast24Hours,
  isWithinLastWeek,
  isWithinLast30Days,
  isWithinSameTimeFrame,
};

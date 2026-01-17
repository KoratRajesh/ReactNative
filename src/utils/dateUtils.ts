const MS_PER_DAY = 24 * 60 * 60 * 1000; // Number of milliseconds in a day
const MONTH_NAMES_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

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

const getOrdinal = (n: number): string => {
  if (n > 3 && n < 21) return 'th';
  switch (n % 10) {
    case 1:
      return 'st';
    case 2:
      return 'nd';
    case 3:
      return 'rd';
    default:
      return 'th';
  }
};

const formatDateVariants = (date = new Date()) => {
  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  const day = date.getDate();
  const month = monthNames[date.getMonth()];
  const yearShort = date.getFullYear().toString().slice(-2); // e.g., '25'
  const monthYear = `${month}’${yearShort}`;
  const sortMonthYear = `${month.slice(0, 3)}’${yearShort}`;
  const fullDate = `${day}${getOrdinal(day)} ${month}’${yearShort}`;
  return { sortMonthYear, monthYear, fullDate };
};

const getFormattedDate = (inputDate?: Date): string => {
  const date = inputDate ?? new Date();
  const day = date.getDate();
  const month = date.toLocaleString('default', { month: 'long' });
  return `${day}${getOrdinal(day)} ${month}`;
};

const formatSubscriptionDate = (dateString: string): string => {
  if (!dateString) return '';

  // Expected: DD/MM/YYYY, HH:mm:ss
  const [datePart, timePart] = dateString.split(', ');
  if (!datePart || !timePart) return dateString;
  const [dayStr, monthStr, yearStr] = datePart.split('/');
  const [hourStr, minuteStr, secondStr] = timePart.split(':');

  if (!dayStr || !monthStr || !yearStr || !hourStr || !minuteStr || !secondStr)
    return dateString;

  const day = Number(dayStr);
  const month = Number(monthStr);
  const year = Number(yearStr);
  const hour = Number(hourStr);
  const minute = Number(minuteStr);
  const second = Number(secondStr);

  //backend date as UTC
  const utcDate = new Date(
    Date.UTC(year, month - 1, day, hour, minute, second)
  );
  if (isNaN(utcDate.getTime())) return dateString;

  const dayNum = utcDate.getDate();
  const monthName = MONTH_NAMES_SHORT[utcDate.getMonth()];
  const fullYear = utcDate.getFullYear();

  return `${dayNum}${getOrdinal(dayNum)} ${monthName} ${fullYear}`;
};

const getDaysRemaining = (dateString: string): number | undefined => {
  if (!dateString) return undefined;
  // Check if it matches the expected DD/MM/YYYY format
  const [datePart] = dateString.split(', ');
  const parts = datePart.split('/');
  if (parts.length !== 3) {
    return undefined;
  }

  const [day, month, year] = parts.map(Number);
  const date = new Date(year, month - 1, day);

  if (isNaN(date.getTime())) {
    return undefined;
  }
  const diffInMs = date.getTime() - Date.now();
  const diffInDays = Math.ceil(diffInMs / MS_PER_DAY);
  return Math.max(diffInDays, 0);
};

export {
  isWithinLast24Hours,
  isWithinLastWeek,
  isWithinLast30Days,
  isWithinSameTimeFrame,
  getFormattedDate,
  formatDateVariants,
  formatSubscriptionDate,
  getDaysRemaining,
};

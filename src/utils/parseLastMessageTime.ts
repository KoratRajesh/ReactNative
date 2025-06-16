const DAY_RANGE_IN_MS = 24 * 60 * 60 * 1000;

const parseLastMessageTime = (timestamp: number) => {
  const givenDate = new Date(timestamp);
  const currentDate = new Date();

  // When timestamp is within 24 hours and on same day, show HH:MM.
  if (
    givenDate.getDate() === currentDate.getDate() &&
    currentDate.getTime() - timestamp < DAY_RANGE_IN_MS
  ) {
    let hour: string | number = givenDate.getHours();
    hour = hour < 10 ? `0${hour}` : hour;

    let minute: string | number = givenDate.getMinutes();
    minute = minute < 10 ? `0${minute}` : minute;

    return `${hour}:${minute}`;
  }

  // When timestamp is within a week, show weekday.
  if (givenDate.getTime() - getFirstDayOfWeek(currentDate).getTime() > 0) {
    const formattedDate = givenDate.toLocaleDateString(undefined, {
      weekday: 'short',
    });

    const weekDay = formattedDate.split(',')[0];
    return `${weekDay}`;
  }

  // When timestamp is within a year, show date in DD/MM.
  const givenYear = givenDate.getFullYear();
  if (givenYear === currentDate.getFullYear()) {
    let date: number | string = givenDate.getDate();
    date = date < 10 ? `0${date}` : date;

    let month: number | string = givenDate.getMonth() + 1;
    month = month < 10 ? `0${month}` : month;

    return `${date}/${month}`;
  }

  // Show year otherwise.
  return `${givenYear}`;
};

const getFirstDayOfWeek = (dateObject: Date) => {
  const firstDayOfWeekIndex = 0;

  const dayOfWeek = dateObject.getDay();
  const firstDayOfWeek = new Date(dateObject);
  const diff =
    dayOfWeek >= firstDayOfWeekIndex
      ? dayOfWeek - firstDayOfWeekIndex
      : 6 - dayOfWeek;

  firstDayOfWeek.setDate(dateObject.getDate() - diff);
  firstDayOfWeek.setHours(0, 0, 0, 0);

  return firstDayOfWeek;
};

export default parseLastMessageTime;

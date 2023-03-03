const DAY_DURATION_IN_MS = 24 * 60 * 60 * 1000;

const getIsOnSameDay = (time: number, otherTime: number) => {
  const firstDate = new Date(time);
  const secondDate = new Date(otherTime);

  const isOnSameDay =
    firstDate.getDate() === secondDate.getDate() &&
    Math.abs(firstDate.getTime() - secondDate.getTime()) < DAY_DURATION_IN_MS;

  return isOnSameDay;
};

export default getIsOnSameDay;

const getIsOnSameDay = (time: number, otherTime: number) => {
  const firstDate = new Date(time);
  const secondDate = new Date(otherTime);

  const isOnSameDay =
    firstDate.getDate() === secondDate.getDate() &&
    firstDate.getMonth() === secondDate.getMonth() &&
    firstDate.getFullYear() === secondDate.getFullYear();

  return isOnSameDay;
};

export default getIsOnSameDay;

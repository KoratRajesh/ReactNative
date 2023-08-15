const months = [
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

const formatDate = (date: string) => {
  console.log(date);
  const dateObject = new Date(date);
  const day = dateObject.getUTCDate().toString().padStart(2, '0');
  const month = months[dateObject.getUTCMonth()];
  const year = dateObject.getUTCFullYear();
  /**
   *
   */

  const formattedDate = `${day}-${month}-${year}`;
  return formattedDate;
};

export default formatDate;

export const categorizeTimeDifference = (timestamp: number) => {
  const now = Date.now(); // Current time in milliseconds
  const differenceInSeconds = Math.floor((now - timestamp) / 1000); // Convert timestamp to milliseconds and calculate difference in seconds
  const diffMinutes = Math.floor(differenceInSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);
  const diffMonths = Math.floor(diffDays / 30.44);
  const diffYears = Math.floor(diffDays / 365.25);
  if (differenceInSeconds < 60) {
    return 'Just now';
  } else if (differenceInSeconds < 3600) {
    // 60 minutes
    return ` ${diffMinutes}m ago`;
  } else if (differenceInSeconds < 86400) {
    // 24 hours
    return `${diffHours} ${diffHours > 1 ? `hrs` : 'hr'} ago`;
  } else if (differenceInSeconds < 2592000) {
    // 30 days
    return `${diffDays} ${diffDays > 1 ? `days` : 'day'} ago`;
  } else if (differenceInSeconds < 31536000) {
    // 12 months
    return `${diffMonths} ${diffMonths > 1 ? 'months' : 'month'} ago`;
  } else {
    return `${diffYears} ${diffYears > 1 ? 'years' : 'year'} ago`;
  }
};

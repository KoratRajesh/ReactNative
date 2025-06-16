const RECORDS = new Map<string, NodeJS.Timeout>();

const debounce = <TA extends Array<any>>(
  key: string,
  func: (...args: TA) => void,
  gap = 500
) => {
  return (...args: TA) => {
    clearTimeout(RECORDS[key]);
    const timeoutId = setTimeout(() => {
      func(...args);
      RECORDS.delete(key);
    }, gap);
    RECORDS[key] = timeoutId;
  };
};

export default debounce;

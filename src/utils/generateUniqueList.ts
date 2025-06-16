const generateUniqueList = <T>(arr1: T[], arr2: T[]): T[] => {
  // Combine the two arrays
  const combinedArray = arr1.concat(arr2);

  // Use a Set to automatically remove duplicates
  const uniqueSet = new Set(combinedArray);

  // Convert the Set back to an array
  const uniqueList = [...uniqueSet];

  return uniqueList;
};

export default generateUniqueList;

const rearrangeArrayItems = <T>(
  array: T[],
  fromIndex: number,
  toIndex: number
): T[] => {
  if (
    fromIndex < 0 ||
    fromIndex >= array.length ||
    toIndex < 0 ||
    toIndex >= array.length
  ) {
    console.error('Invalid indices provided.');
  }

  const removedItem = array.splice(fromIndex, 1)[0];

  array.splice(toIndex, 0, removedItem);

  return array;
};
export default rearrangeArrayItems;

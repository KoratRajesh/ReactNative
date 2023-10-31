import { Group } from '@api/v3/ugc/types';

function uniqueArray(arr1: Group[], arr2: Group[]): Group[] {
  // Combine the two arrays
  const combinedArray = arr1.concat(arr2);

  // Use a Set to automatically remove duplicates
  const uniqueSet = new Set(combinedArray);

  // Convert the Set back to an array
  const uniqueArray = [...uniqueSet];

  return uniqueArray;
}

export default uniqueArray;

function getRandomStrings(strings: string[]): [string, string] {
  // Ensure the array has enough elements to select two unique ones
  if (strings.length < 2) {
    throw new Error('Array must contain at least two elements.');
  }

  // Get a random index for the first string
  const firstIndex = Math.floor(Math.random() * strings.length);

  // Get a random index for the second string, ensuring it's different from the first one
  let secondIndex = Math.floor(Math.random() * strings.length);
  while (secondIndex === firstIndex) {
    secondIndex = Math.floor(Math.random() * strings.length);
  }

  // Return the two randomly selected strings
  return [strings[firstIndex], strings[secondIndex]];
}

// Example usage:
const myStrings = ['apple', 'banana', 'cherry', 'date', 'elderberry'];
const randomPair = getRandomStrings(myStrings);
console.log(randomPair); // Output example: ['cherry', 'elderberry']

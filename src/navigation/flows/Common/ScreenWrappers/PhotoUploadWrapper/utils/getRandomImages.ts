const getRandomImages = (strings: string[], n: number): string[] => {
  if (strings.length < n) {
    throw new Error('Array must contain at least ' + n + ' elements.');
  }

  const randomIndices: number[] = [];
  while (randomIndices.length < n) {
    const randomIndex = Math.floor(Math.random() * strings.length);
    if (!randomIndices.includes(randomIndex)) {
      randomIndices.push(randomIndex);
    }
  }

  return randomIndices.map((index) => strings[index]);
};

export default getRandomImages;

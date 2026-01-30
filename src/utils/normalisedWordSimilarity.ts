const normalizedWordSimilarity = (str1: string, str2: string): number => {
  const normalize = (str: string) =>
    str
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .trim();

  const normalized1 = normalize(str1);
  const normalized2 = normalize(str2);

  if (normalized1 === normalized2) return 1.0;

  const words1 = normalized1.split(/\s+/).filter((word) => word.length > 0);
  const words2 = normalized2.split(/\s+/).filter((word) => word.length > 0);

  if (words1.length === 0 && words2.length === 0) return 1.0;
  if (words1.length === 0 || words2.length === 0) return 0.0;

  // Calculate word-level Jaccard similarity
  const set1 = new Set(words1);
  const set2 = new Set(words2);
  const intersection = new Set([...set1].filter((word) => set2.has(word)));
  const union = new Set([...set1, ...set2]);

  return Math.round((intersection.size / union.size) * 100) / 100;
};

export default normalizedWordSimilarity;

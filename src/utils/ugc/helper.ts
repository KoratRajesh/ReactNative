import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

const lastShownKey = MetaInfoStorageKeys.FcVictoryModalLastShown;
const prevRankKey = MetaInfoStorageKeys.FcUserPreviousRank;
const getTodayDate = (): string => {
  return new Date().toISOString().split('T')[0];
};

const hasSeenModalToday = (): boolean => {
  const lastShownDate = primitiveStorage.getString(lastShownKey);
  return lastShownDate === getTodayDate();
};

const markModalAsShownToday = (): void => {
  primitiveStorage.set(lastShownKey, getTodayDate());
};

const getPreviousRank = (): number | null => {
  const rank = primitiveStorage.getNumber(prevRankKey);
  return rank ?? null;
};

const setPreviousRank = (rank: number): void => {
  primitiveStorage.set(prevRankKey, rank);
};

const isUserPromoted = (currentRank: number): boolean => {
  const previousRank = getPreviousRank();
  setPreviousRank(currentRank);
  return previousRank !== null && currentRank < previousRank;
};

const shouldShowCelebrationModal = (currentRank?: number): boolean => {
  const seenToday = hasSeenModalToday();
  if (currentRank) {
    const promoted = isUserPromoted(currentRank);
    if (promoted) return true;
  }
  return !seenToday;
};

export { markModalAsShownToday, hasSeenModalToday, shouldShowCelebrationModal };

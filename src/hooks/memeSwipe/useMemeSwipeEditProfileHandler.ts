import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useCallback } from 'react';

const MODAL_STORAGE_KEY = MetaInfoStorageKeys.MemeSwipeEditProfileInfo;
const MIN_TIME_GAP = 6 * 60 * 60 * 1000;
const MAX_SHOW_COUNT = 2;

const getStoredData = (): { lastShownTime: string | null; count: number } => {
  const storedData = primitiveStorage.getString(MODAL_STORAGE_KEY);
  return storedData
    ? JSON.parse(storedData)
    : { lastShownTime: null, count: 0 };
};

const saveStoredData = (data: { lastShownTime: string; count: number }) => {
  primitiveStorage.set(MODAL_STORAGE_KEY, JSON.stringify(data));
};

const useMemeSwipeEditProfileHandler = () => {
  const getData = useCallback(() => getStoredData(), []);

  const saveData = useCallback(
    (data: { lastShownTime: string; count: number }) => saveStoredData(data),
    []
  );

  const canShowMemeSwipeEditProfile = useCallback(() => {
    const { lastShownTime, count } = getData();
    const now = new Date();

    if (count >= MAX_SHOW_COUNT || lastShownTime === null) return false;

    const lastShownDate = lastShownTime ? new Date(lastShownTime) : null;
    const isDifferentDate =
      !lastShownDate || lastShownDate.toDateString() !== now.toDateString();
    const hasMinTimeGap =
      !lastShownDate || now.getTime() - lastShownDate.getTime() >= MIN_TIME_GAP;
    return isDifferentDate && hasMinTimeGap;
  }, [getData]);

  const modalIsOpen = useCallback(() => {
    const now = new Date().toISOString();
    const { count } = getData();
    saveData({ lastShownTime: now, count: count + 1 });
  }, [getData, saveData]);

  return {
    canShowMemeSwipeEditProfile,
    modalIsOpen,
  };
};

export default useMemeSwipeEditProfileHandler;

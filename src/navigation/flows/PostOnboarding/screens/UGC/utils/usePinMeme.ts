import { useQueryClient } from '@providers';
import useDeleteMemes from './useDeleteMemes';
import { QueryKeyGenerator } from '@utils';
import { ProfileUgcMeme } from '@types';

type IPages = {
  items: ProfileUgcMeme[];
};
type InfiniteQueryData = {
  pages: IPages[];
  pageParams: unknown[];
};
const findMeme = (
  memeId: number,
  pages: IPages[]
): ProfileUgcMeme | undefined => {
  const memes = pages.flatMap((page) => page.items);
  const meme = memes.find((meme) => meme.ugcMemeId === memeId);
  return meme;
};
const usePinMeme = () => {
  const queryKey = QueryKeyGenerator.MyMemes(1);
  const queryClient = useQueryClient();
  const { deleteSingleMeme } = useDeleteMemes({ publishSection: 1 });
  const insertIntoSortedArray = (
    list: ProfileUgcMeme[],
    meme: ProfileUgcMeme
  ) => {
    let low = 0;
    let high = list.length;

    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      if (list[mid]['publishedAtTs'] <= meme['publishedAtTs']) {
        high = mid;
      } else {
        low = mid + 1;
      }
    }

    // Insert the number at the correct position
    list.splice(low, 0, meme);
    return list;
  };

  const updateQueryData = (meme: ProfileUgcMeme): void => {
    queryClient.setQueryData(queryKey, (prev: InfiniteQueryData) => {
      return {
        ...prev,
        pages: prev.pages.map((page, index) => {
          if (index > 0) {
            return page;
          } else {
            return {
              ...page,
              items: [meme, ...page.items],
            };
          }
        }),
      };
    });
  };
  /**
   * Pins a meme by updating its isPinned property to true
   * @param {number} memeId - The ID of the meme to be pinned
   * @param {number} totalPinnedMemes - The total number of pinned memes
   */
  const pinMeme = (memeId: number, totalPinnedMemes: number) => {
    const oldData = queryClient.getQueryData<InfiniteQueryData>(queryKey);

    const meme = findMeme(memeId, oldData?.pages ?? []);

    if (!meme) return;

    deleteSingleMeme(memeId);

    const updatedMeme: ProfileUgcMeme = { ...meme, isPinned: true };

    updateQueryData(updatedMeme);

    if (totalPinnedMemes >= 3) {
      unPinMeme(memeId, totalPinnedMemes);
    }
  };

  const unPinMeme = (memeId: number, pinnedCount: number) => {
    const oldData = queryClient.getQueryData<InfiniteQueryData>(queryKey);

    const meme = findMeme(memeId, oldData?.pages ?? []);

    if (!meme) return;

    const updatedMeme: ProfileUgcMeme = { ...meme, isPinned: false };

    queryClient.setQueryData(queryKey, (prev: InfiniteQueryData) => {
      return {
        ...prev,
        pages: prev.pages.map((page, index) => {
          const lastItem = page.items[page.items.length - 1];
          if (!lastItem) {
            return page;
          }
          const lastItemTimeStamp = lastItem.publishedAtTs;
          if (lastItemTimeStamp < updatedMeme.publishedAtTs) {
            console.log('lastItemTimeStamp > updatedMeme.publishedAtTs', {
              lastItemTimeStamp,
              updatedMeme: updatedMeme.publishedAtTs,
            });
            const pageToCheck =
              index == 0 ? page.items.slice(pinnedCount) : page.items;
            return {
              ...page,
              items: insertIntoSortedArray(pageToCheck, updatedMeme),
            };
          } else {
            return page;
          }
        }),
      };
    });
  };

  return { pinMeme, unPinMeme };
};
export default usePinMeme;

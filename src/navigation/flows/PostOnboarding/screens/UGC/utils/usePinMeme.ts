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
  const findPositionToInsert = (
    meme: ProfileUgcMeme,
    pinnedCount: number
  ): { pageIndex: number; newPosition: number } => {
    const data = queryClient.getQueryData<InfiniteQueryData>(queryKey);
    if (!data) return { newPosition: -1, pageIndex: -1 };

    let newPosition = 0;
    let pageIndex = 0;

    for (let i = 0; i < data.pages.length; i++) {
      const page = data.pages[i];

      // Skip pinned items on the first page
      const startIndex = i === 0 ? pinnedCount : 0;

      for (let j = startIndex; j < page.items.length; j++) {
        const currentPublishedAt = new Date(
          page.items[j].publishedAtTs
        ).getTime();
        const memePublishedAt = new Date(meme.publishedAtTs).getTime();

        if (currentPublishedAt < memePublishedAt) {
          newPosition++;
        } else {
          break;
        }
      }

      if (newPosition < page.items.length - startIndex) {
        pageIndex = i;
        break;
      }

      // Adjust newPosition for pinned items on subsequent pages
      if (i > 0) {
        newPosition += pinnedCount;
      }
    }

    return { newPosition, pageIndex };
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
    console.log('unpin', { memeId });
    const oldData = queryClient.getQueryData<InfiniteQueryData>(queryKey);

    const meme = findMeme(memeId, oldData?.pages ?? []);

    if (!meme) return;

    deleteSingleMeme(memeId);

    const updatedMeme: ProfileUgcMeme = { ...meme, isPinned: false };

    queryClient.setQueryData(queryKey, (prev: InfiniteQueryData) => {
      const { newPosition, pageIndex } = findPositionToInsert(
        updatedMeme,
        pinnedCount
      );
      console.log({ newIndex: newPosition, pageIndex });
      const newData = { ...prev };
      newData.pages[pageIndex].items.splice(newPosition, 0, updatedMeme);
      return newData;
    });
  };

  return { pinMeme, unPinMeme };
};
export default usePinMeme;

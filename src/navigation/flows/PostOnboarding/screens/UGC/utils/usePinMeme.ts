import { useQueryClient } from '@providers';
import useDeleteMemes from './useDeleteMemes';
import { QueryKeyGenerator } from '@utils';
import { ProfileUgcMeme } from '@types';

type IPages = {
  items: ProfileUgcMeme[];
  totalCount: number;
};
type InfiniteQueryData = {
  pages: IPages[];
  pageParams: unknown[];
};

/**
 * Finds a meme by its ID in the given array of pages.
 *
 * @param {number} memeId - The ID of the meme to find
 * @param {IPages[]} pages - The array of pages containing memes
 * @return {ProfileUgcMeme | undefined} The found meme or undefined if not found
 */
const findMeme = (
  memeId: number,
  pages: IPages[]
): ProfileUgcMeme | undefined => {
  const memes = pages.flatMap((page) => page.items);
  const meme = memes.find((meme) => meme.ugcMemeId === memeId);
  return meme;
};

/**
 * Finds the index where the target ProfileUgcMeme should be inserted into the sorted array based on its published timestamp.
 * @param {ProfileUgcMeme[]} arr - The sorted array of ProfileUgcMemes.
 * @param {ProfileUgcMeme} target - The ProfileUgcMeme to be inserted.
 * @param {number} skipCount - The number of items to skip from the beginning of the array before searching for insertion index.
 * @returns {number} The index where the target ProfileUgcMeme should be inserted.
 */
const findInsertIndex = (
  arr: ProfileUgcMeme[],
  target: ProfileUgcMeme,
  skipCount: number
) => {
  let left = Math.max(0, skipCount - 1);
  let right = arr.length - 1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);

    if (arr[mid].publishedAtTs === target.publishedAtTs) {
      return mid;
    } else if (arr[mid].publishedAtTs < target.publishedAtTs) {
      right = mid - 1;
    } else {
      left = mid + 1;
    }
  }

  return left;
};

/**
 * Finds the page index where the given meme should be inserted into the pages array based on its timestamp.
 * @param {ProfileUgcMeme} meme - The meme to be inserted.
 * @param {IPages[]} pages - An array of pages containing memes.
 * @returns {number} The page index where the meme should be inserted.
 */
const findPageIndexToInsert = (meme: ProfileUgcMeme, pages: IPages[]) => {
  let indexToReturn = pages.length; // Default to inserting at the end

  for (let i = 0; i < pages.length; i++) {
    const currentPage = pages[i].items;

    // Check if the page is empty or if the meme's timestamp is greater than the last meme on the page
    if (
      currentPage.length === 0 ||
      meme.publishedAtTs > currentPage[currentPage.length - 1].publishedAtTs
    ) {
      indexToReturn = i;
      break; // Found the appropriate page, exit loop
    }
  }

  // If the indexToReturn is beyond the existing pages, adjust it to insert at the last available page
  if (indexToReturn === pages.length && pages.length > 0) {
    indexToReturn = pages.length - 1;
  }

  return indexToReturn;
};

const usePinMeme = () => {
  const queryClient = useQueryClient();
  const queryKey = QueryKeyGenerator.MyMemes(1);

  const { deleteSingleMeme } = useDeleteMemes({ publishSection: 1 });

  /**
   * Pins a meme by updating its isPinned property to true
   * @param {number} memeId - The ID of the meme to be pinned
   * @param {number} totalPinnedMemes - The total number of pinned memes
   */
  const pinMeme = (memeId: number, totalPinnedMemes: number) => {
    const oldData = queryClient.getQueryData<InfiniteQueryData>(queryKey);
    const pages = oldData?.pages ?? [];
    const meme = findMeme(memeId, pages);

    if (!meme) return;

    deleteSingleMeme(memeId);

    const updatedMeme: ProfileUgcMeme = { ...meme, isPinned: true };

    queryClient.setQueryData(queryKey, (prev: InfiniteQueryData) => {
      return {
        ...prev,
        pages: prev.pages.map((page, index) => {
          if (index > 0) {
            return page;
          } else {
            return {
              ...page,
              items: [updatedMeme, ...page.items],
            };
          }
        }),
      };
    });

    if (totalPinnedMemes > 3 && pages.length > 0) {
      unPinMeme(pages[0]['items'][3].ugcMemeId, totalPinnedMemes + 1);
    }
  };

  /**
   * Unpins a meme by setting its isPinned property to false and updates the query data accordingly.
   * @param {number} memeId - The ID of the meme to unpin.
   * @param {number} pinnedCount - The number of pinned memes before unpinning.
   */
  const unPinMeme = (memeId: number, pinnedCount: number) => {
    // Fetch necessary data from the queryClient or provide defaults
    const oldData = queryClient.getQueryData<InfiniteQueryData>(queryKey) ?? {
      pages: [],
    };
    const pages = oldData.pages;

    // Find the meme to unpin
    const meme = findMeme(memeId, pages);
    if (!meme) return;

    // Create the updated meme object with isPinned set to false
    const updatedMeme: ProfileUgcMeme = {
      ...meme,
      isPinned: false,
    };

    // Update the query data
    queryClient.setQueryData<InfiniteQueryData>(queryKey, (prev) => {
      if (!prev) return prev; // Handle case when previous data is undefined

      // Remove the meme from the appropriate page
      const updatedPagesWithoutMeme = prev.pages.map((page, index) => {
        if (index === 0) {
          return {
            ...page,
            items: page.items.filter((meme) => meme.ugcMemeId !== memeId),
          };
        } else {
          return page;
        }
      });
      const pageIndex = findPageIndexToInsert(
        updatedMeme,
        updatedPagesWithoutMeme
      );
      const skipCount = pageIndex === 0 ? pinnedCount : 0;
      const memeIndex = findInsertIndex(
        updatedPagesWithoutMeme[pageIndex].items,
        updatedMeme,
        skipCount
      );
      const updatedPage = {
        ...updatedPagesWithoutMeme[pageIndex],
        items: [
          ...updatedPagesWithoutMeme[pageIndex].items.slice(0, memeIndex),
          updatedMeme,
          ...updatedPagesWithoutMeme[pageIndex].items.slice(memeIndex),
        ],
      };

      // Update the query data
      return {
        ...prev,
        pages: updatedPagesWithoutMeme.map((page, index) => {
          if (index === pageIndex) {
            return updatedPage;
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

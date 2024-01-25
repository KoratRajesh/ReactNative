import { useQueryClient } from '@providers';
import useDeleteMemes from './useDeleteMemes';
import { QueryKeyGenerator } from '@utils';
import { UgcMeme } from '@types';
import { QueryClient } from '@tanstack/react-query';

type IPages = {
  memes: UgcMeme[];
};
type InfiniteQueryData = {
  pages: IPages[];
  pageParams: unknown[];
};
const findMeme = (memeId: number, pages: IPages[]): UgcMeme | undefined => {
  const memes = pages.flatMap((page) => page.memes);
  const meme = memes.find((meme) => meme.ugcMemeId === memeId);
  return meme;
};
const updateQueryData = (meme: UgcMeme, queryClient: QueryClient): void => {
  queryClient.setQueryData(
    QueryKeyGenerator.MyUgcMemesData(),
    (prev: InfiniteQueryData) => {
      return {
        ...prev,
        pages: prev.pages.map((page, index) => {
          if (index > 0) {
            return page;
          } else {
            return {
              ...page,
              memes: [meme, ...page.memes],
            };
          }
        }),
      };
    }
  );
};
const usePinMeme = () => {
  const queryClient = useQueryClient();
  const { deleteSingleMeme } = useDeleteMemes();

  /**
   * Pins a meme by updating its isPinned property to true
   * @param {number} memeId - The ID of the meme to be pinned
   * @param {number} totalPinnedMemes - The total number of pinned memes
   */
  const pinMeme = (memeId: number, totalPinnedMemes: number) => {
    console.log({ totalPinnedMemes });

    const oldData = queryClient.getQueryData<InfiniteQueryData>(
      QueryKeyGenerator.MyUgcMemesData()
    );

    const meme = findMeme(memeId, oldData?.pages ?? []);

    if (!meme) return;

    deleteSingleMeme(memeId);

    const updatedMeme: UgcMeme = { ...meme, isPinned: true };

    updateQueryData(updatedMeme, queryClient);
  };

  const unPinMeme = (memeId: number) => {
    const oldData = queryClient.getQueryData<InfiniteQueryData>(
      QueryKeyGenerator.MyUgcMemesData()
    );
    const meme = findMeme(memeId, oldData?.pages ?? []);
    if (!meme) return;
    const updatedMeme: UgcMeme = { ...meme, isPinned: false };
    updateQueryData(updatedMeme, queryClient);
  };

  return { pinMeme, unPinMeme };
};
export default usePinMeme;

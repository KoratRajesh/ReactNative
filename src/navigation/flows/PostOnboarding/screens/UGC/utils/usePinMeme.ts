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
  const pinMeme = (memeId: number) => {
    const oldData = queryClient.getQueryData<InfiniteQueryData>(
      QueryKeyGenerator.MyUgcMemesData()
    );
    const meme = findMeme(memeId, oldData?.pages ?? []);
    if (!meme) return;
    deleteSingleMeme(memeId);
    const updatedMeme: UgcMeme = { ...meme, isPinned: true };
    // add the updated meme to the top of the list
    updateQueryData(updatedMeme, queryClient);
  };

  return { pinMeme };
};
export default usePinMeme;

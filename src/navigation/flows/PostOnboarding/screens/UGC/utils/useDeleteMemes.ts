import { useQueryClient } from '@providers';
import { UgcMeme } from '@types';
import { QueryKeyGenerator } from '@utils';

type InfiniteQueryData = {
  pages: { memes: UgcMeme[] }[];
  pageParams: unknown[];
};
const useDeleteMemes = () => {
  const queryClient = useQueryClient();
  const deleteMultipleMemes = (memeIds: number[]) => {
    const oldData = queryClient.getQueryData<InfiniteQueryData>(
      QueryKeyGenerator.MyUgcMemesData()
    ) as InfiniteQueryData;
    const newData = { ...oldData };
    queryClient.setQueryData(QueryKeyGenerator.MyUgcMemesData(), () => ({
      ...newData,
      pages: oldData.pages.map((page) => {
        return {
          ...page,
          totalCount: page.memes.filter(
            (meme) => !memeIds.includes(meme.ugcMemeId)
          ).length,
          memes: page.memes.filter((meme) => !memeIds.includes(meme.ugcMemeId)),
        };
      }),
    }));
  };
  const deleteSingleMeme = (memeId: number) => {
    const oldData = queryClient.getQueryData<InfiniteQueryData>(
      QueryKeyGenerator.MyUgcMemesData()
    ) as InfiniteQueryData;
    const newData = { ...oldData };
    queryClient.setQueryData(QueryKeyGenerator.MyUgcMemesData(), () => ({
      ...newData,
      pages: oldData.pages.map((page) => {
        return {
          ...page,
          totalCount: page.memes.filter((meme) => meme.ugcMemeId !== memeId)
            .length,
          memes: page.memes.filter((meme) => meme.ugcMemeId !== memeId),
        };
      }),
    }));
  };
  return { deleteMultipleMemes, deleteSingleMeme };
};
export default useDeleteMemes;

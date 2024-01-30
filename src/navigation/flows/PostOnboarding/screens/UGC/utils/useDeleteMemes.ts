import { useQueryClient } from '@providers';
import { NewUgcMeme } from '@types';
import { QueryKeyGenerator } from '@utils';

type InfiniteQueryData = {
  pages: { items: NewUgcMeme[] }[];
  pageParams: unknown[];
};
const useDeleteMemes = ({ publishSection }: { publishSection: number }) => {
  const queryClient = useQueryClient();
  const queryKey = QueryKeyGenerator.MyMemes(publishSection);
  const deleteMultipleMemes = (memeIds: number[]) => {
    const oldData = queryClient.getQueryData<InfiniteQueryData>(
      queryKey
    ) as InfiniteQueryData;
    const newData = { ...oldData };
    queryClient.setQueryData(queryKey, () => ({
      ...newData,
      pages: oldData.pages.map((page) => {
        return {
          ...page,
          totalCount: page.items.filter(
            (meme) => !memeIds.includes(meme.ugcMemeId)
          ).length,
          items: page.items.filter((meme) => !memeIds.includes(meme.ugcMemeId)),
        };
      }),
    }));
  };
  const deleteSingleMeme = (memeId: number) => {
    const oldData = queryClient.getQueryData<InfiniteQueryData>(
      queryKey
    ) as InfiniteQueryData;
    const newData = { ...oldData };
    queryClient.setQueryData(queryKey, () => ({
      ...newData,
      pages: oldData.pages.map((page) => {
        return {
          ...page,
          totalCount: page.items.filter((meme) => meme.ugcMemeId !== memeId)
            .length,
          items: page.items.filter((meme) => meme.ugcMemeId !== memeId),
        };
      }),
    }));
  };
  return { deleteMultipleMemes, deleteSingleMeme };
};
export default useDeleteMemes;

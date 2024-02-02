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
  /**
   * Deletes multiple memes from the query data.
   *
   * @param {number[]} memeIds - An array of meme IDs to be deleted
   * @return {void}
   */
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
  /**
   * Deletes a single meme from the query data.
   *
   * @param {number} memeId - the ID of the meme to be deleted
   * @return {void}
   */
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
  /**
   * Determines the text key for the given NewUgcMeme item.
   *
   * @param {NewUgcMeme} item - the item to determine the text key for
   * @return {string} the determined text key
   */
  const determineTextKey = (publishSections: number[]): string => {
    const lookupTable = {
      '1': 'profile',
      '2': 'memeverse',
      '1,2': 'profile_memeverse',
    };

    const key = publishSections.sort().join(',');

    return lookupTable[key] || '';
  };
  return { deleteMultipleMemes, deleteSingleMeme, determineTextKey };
};
export default useDeleteMemes;

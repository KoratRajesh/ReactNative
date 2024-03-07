import { useQueryClient } from '@providers';
import { Bookmark } from '@types';
import { QueryKeyGenerator } from '@utils';

type InfiniteQueryData = {
  pages: { bookmarks: Bookmark[] }[];
  pageParams: unknown[];
};
const useBookmarkHelper = () => {
  const queryClient = useQueryClient();

  const updateMemesData = (memeIds: number[]) => {
    const oldData = queryClient.getQueryData<InfiniteQueryData>(
      QueryKeyGenerator.BookmarkData()
    );
    if (!oldData) return;
    const newData = { ...oldData };
    queryClient.setQueryData(QueryKeyGenerator.BookmarkData(), () => ({
      ...newData,
      pages: oldData.pages.map((page) => {
        return {
          ...page,
          bookmarks: page.bookmarks.filter(
            (item) => !memeIds.includes(item.bookmarkId)
          ),
        };
      }),
    }));
  };
  return { updateMemesData };
};

export default useBookmarkHelper;

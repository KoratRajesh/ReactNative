import { useQueryClient } from '@providers';
import { InfiniteData } from '@tanstack/react-query';
import { NewUgcMeme } from '@types';
import { QueryKeyGenerator } from '@utils';
type IData = InfiniteData<{
  totalCount: number;
  items: NewUgcMeme[];
}>;
const useToggleUgcSections = ({ memeId }: { memeId: number }) => {
  const queryClient = useQueryClient();

  const profileQueryKey = QueryKeyGenerator.MyMemes(1);
  const memeverseQueryKey = QueryKeyGenerator.MyMemes(2);

  const findInList = (sections: number[]) => {
    const queryData = sections.includes(1)
      ? queryClient.getQueryData<IData>(profileQueryKey)
      : queryClient.getQueryData<IData>(memeverseQueryKey);
    if (!queryData) return;
    const allMemes = queryData.pages.flatMap((page) => page.items);

    return allMemes.find((meme) => meme.ugcMemeId === memeId);
  };

  const removeMemeFromList = (key: 'profile' | 'memeverse') => {
    const queryKey = key === 'profile' ? profileQueryKey : memeverseQueryKey;

    queryClient.setQueryData(queryKey, (oldData: IData) => {
      return {
        ...oldData,
        pages: oldData.pages.map((page) => {
          return {
            ...page,
            items: page.items.filter((meme) => meme.ugcMemeId !== memeId),
          };
        }),
      };
    });
  };
  const addToList = (
    key: 'profile' | 'memeverse',
    sections: number[],
    updatedSections: number[]
  ) => {
    const meme = findInList(sections);
    if (!meme) return;
    const queryKey = key === 'profile' ? profileQueryKey : memeverseQueryKey;
    queryClient.setQueryData(queryKey, (oldData: IData) => {
      return {
        ...oldData,
        pages: oldData.pages.map((page, index) => {
          if (index !== 0) {
            return page;
          } else {
            return {
              ...page,
              items: [
                {
                  ...meme,
                  publishSections: updatedSections,
                },
                ...page.items,
              ],
            };
          }
        }),
      };
    });
  };

  const handleToggle = (prevState: Set<number>, updatedState: Set<number>) => {
    const sectionsAdded = [...updatedState].filter((s) => !prevState.has(s));
    const sectionsRemoved = [...prevState].filter((s) => !updatedState.has(s));

    sectionsAdded.forEach((section) => {
      if (section === 1) {
        // If added to profile, remove from memeverse and add to profile
        addToList('profile', Array.from(prevState), Array.from(updatedState));
        // removeMemeFromList('memeverse');
      } else if (section === 2) {
        // If added to memeverse, remove from profile and add to memeverse
        addToList('memeverse', Array.from(prevState), Array.from(updatedState));
        // removeMemeFromList('profile');
      }
    });

    sectionsRemoved.forEach((section) => {
      if (section === 1) {
        removeMemeFromList('profile');
      } else if (section === 2) {
        removeMemeFromList('memeverse');
      }
    });
  };
  return { handleToggle };
};

export default useToggleUgcSections;

import { InfiniteData } from '@tanstack/react-query';

import { useQueryClient } from '@providers';
import { NewUgcMeme, ProfileUgcMeme } from '@types';
import { QueryKeyGenerator } from '@utils';
type IData = InfiniteData<{
  totalCount: number;
  items: NewUgcMeme[];
}>;
type IProfileData = InfiniteData<{
  totalCount: number;
  items: ProfileUgcMeme[];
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

  const removeMemeFromList = (
    key: 'profile' | 'memeverse',
    prevState: number[],
    updatedState: number[]
  ) => {
    const queryKey = key === 'profile' ? profileQueryKey : memeverseQueryKey;
    const otherKey = key === 'profile' ? memeverseQueryKey : profileQueryKey;

    queryClient.setQueryData(queryKey, (oldData: IData) => {
      return {
        ...oldData,
        pages: oldData.pages.map((page) => {
          return {
            ...page,
            items: page.items.filter((meme) => meme.ugcMemeId !== memeId),
            totalCount: page.totalCount - 1,
          };
        }),
      };
    });

    if (prevState.length == 2) {
      queryClient.setQueryData(otherKey, (oldData: IData) => {
        return {
          ...oldData,
          pages: oldData.pages.map((page) => {
            return {
              ...page,
              items: page.items.map((meme) => {
                if (meme.ugcMemeId === memeId) {
                  return {
                    ...meme,
                    publishSections: updatedState,
                  };
                }
                return meme;
              }),
            };
          }),
        };
      });
    }
  };
  const addToList = (
    key: 'profile' | 'memeverse',
    previousSections: number[],
    updatedSections: number[],
    skipCount: number
  ) => {
    const meme = findInList(previousSections);
    if (!meme) return;
    const queryKey = key === 'profile' ? profileQueryKey : memeverseQueryKey;
    const otherKey = key === 'profile' ? memeverseQueryKey : profileQueryKey;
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
                ...page.items.slice(0, skipCount),
                {
                  ...meme,
                  publishSections: updatedSections,
                  parentSection: key,
                  isPinned: key === 'memeverse' ? false : meme.isPinned,
                },
                ...page.items.slice(skipCount),
              ],
              totalCount: page.totalCount + 1,
            };
          }
        }),
      };
    });
    if (updatedSections.length == 2) {
      queryClient.setQueryData(otherKey, (oldData: IData) => {
        return {
          ...oldData,
          pages: oldData.pages.map((page) => {
            return {
              ...page,
              items: page.items.map((meme) => {
                if (meme.ugcMemeId === memeId) {
                  return {
                    ...meme,
                    publishSections: updatedSections,
                  };
                }
                return meme;
              }),
            };
          }),
        };
      });
    }
  };

  const handleToggle = (prevState: Set<number>, updatedState: Set<number>) => {
    const sectionsAdded = [...updatedState].filter((s) => !prevState.has(s));
    const sectionsRemoved = [...prevState].filter((s) => !updatedState.has(s));

    sectionsAdded.forEach((section) => {
      if (section === 1) {
        let skipCount = 0;
        const profileFirstPageItems =
          queryClient.getQueryData<IProfileData>(profileQueryKey)?.pages[0]
            .items ?? [];

        // calculate the pinned memes in profile
        for (let i = 0; i < profileFirstPageItems.length; i++) {
          const element = profileFirstPageItems[i];
          if (!element.isPinned) {
            break;
          }
          skipCount++;
        }
        addToList(
          'profile',
          Array.from(prevState),
          Array.from(updatedState),
          skipCount // for inserting the meme that comes to my profile only after the pinned memes
        );
      } else if (section === 2) {
        addToList(
          'memeverse',
          Array.from(prevState),
          Array.from(updatedState),
          0
        );
      }
    });

    sectionsRemoved.forEach((section) => {
      if (section === 1) {
        removeMemeFromList(
          'profile',
          Array.from(prevState),
          Array.from(updatedState)
        );
      } else if (section === 2) {
        removeMemeFromList(
          'memeverse',
          Array.from(prevState),
          Array.from(updatedState)
        );
      }
    });
  };
  return { handleToggle };
};

export default useToggleUgcSections;

import { useCallback, useMemo } from 'react';

import {
  MemeTaggingData,
  TagMemeItemData,
  useFetchAllUgcTags,
  useFetchUgcProfile,
  useMemeTaggingData,
  useUploadMemesFromGallery,
} from '@hooks';
import { getSelectedSeedsV2 } from '../../../utils';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { setInitialMemeData } from './setInitialMemeData';
import { CommonTags } from '@api/v3/ugc/types';
import { AllUgcTagsData } from '@hooks/ugc/useFetchAllUgcTags';

const emptyTag = {
  header: '',
  sectionType: '',
  seeds: [],
  selectMax: 0,
  selectMin: 0,
};
const useUgcTaggingHelpers = () => {
  const { data: tagsData } = useFetchAllUgcTags();
  const { data: memeTaaggingData } = useMemeTaggingData();
  const { getMemeFromGallery } = useUploadMemesFromGallery();
  const { data: ugcProfile } = useFetchUgcProfile({
    select: (data) => ({
      permissions: data.ugcUser.permissions,
      defaultPublishSections: data.ugcUser.defaultPublishSections,
    }),
  });

  const queryClient = useQueryClient();

  const isDataPublishable = useCallback(() => {
    const miscMin = tagsData?.miscTags.selectMin ?? 0;
    const categoryMin = tagsData?.categories.selectMin ?? 0;
    const langMin = tagsData?.languages.selectMin ?? 0;

    if (!memeTaaggingData) return false;
    const validityArray = [...memeTaaggingData.ugcMemes.values()].map(
      (meme) => {
        const selectedCategpryLength = getSelectedSeedsV2(meme).length;
        const isValid =
          meme.languages.size >= langMin &&
          meme.miscTags.size >= miscMin &&
          selectedCategpryLength >= categoryMin;
        return isValid;
      }
    );
    return !validityArray.includes(false);
  }, [
    memeTaaggingData,
    tagsData?.categories.selectMin,
    tagsData?.languages.selectMin,
    tagsData?.miscTags.selectMin,
  ]);

  const removeCurrentMeme = useCallback(() => {
    const mapCopy = new Map(memeTaaggingData?.ugcMemes);
    const memeId = memeTaaggingData?.currentMeme.identifier as number;
    const keysArray = Array.from(mapCopy.keys());
    mapCopy.delete(memeId);

    let newCurrentMeme: TagMemeItemData | undefined = undefined;

    if (keysArray.length > 0) {
      const currentIndex = keysArray.indexOf(memeId);
      if (currentIndex === 0) {
        // If the removed item was the first one, set `currentMeme` to the next item
        newCurrentMeme = mapCopy.get(keysArray[1]);
      } else if (currentIndex > 0) {
        // If the removed item was not the first one, set `currentMeme` to the previous item
        newCurrentMeme = mapCopy.get(keysArray[currentIndex - 1]);
      }
    }
    queryClient.setQueryData<MemeTaggingData>(
      QueryKeyGenerator.MemeTaggingData(),
      (previousData: MemeTaggingData) => {
        return {
          ...previousData,
          ugcMemes: mapCopy,
          currentMeme: newCurrentMeme as TagMemeItemData,
        };
      }
    );
  }, [
    memeTaaggingData?.currentMeme.identifier,
    memeTaaggingData?.ugcMemes,
    queryClient,
  ]);
  const addMemeToTaggingFlow = useCallback(
    async (action?: 'add' | 'update') => {
      const isUploadingFirstTime =
        ugcProfile?.defaultPublishSections.length === 0;
      const maxAllowed = isUploadingFirstTime ? 1 : 4;
      const maxToSelect =
        maxAllowed - (memeTaaggingData ? memeTaaggingData.ugcMemes.size : 0);
      const maxFiles = action === 'update' ? maxAllowed : maxToSelect;

      const images = await getMemeFromGallery({
        maxFiles,
        canUploadVideo: ugcProfile?.permissions?.uploads.video,
      });
      if (!images) return;

      const mapCopy = new Map(memeTaaggingData?.ugcMemes);
      if (action === 'update') {
        mapCopy.delete(memeTaaggingData?.currentMeme.identifier as number);
      }

      // Find the maximum key in the map
      const maxKey = Math.max(...Array.from(mapCopy.keys()), -1);

      images.slice(0, maxToSelect).forEach((image, index) => {
        // Generate the next key by adding 1 to the maximum key
        const nextKey = maxKey + 1 + index;
        mapCopy.set(nextKey, setInitialMemeData(image, nextKey));
      });

      const keysArray = Array.from(mapCopy.keys());
      queryClient.setQueryData<MemeTaggingData>(
        QueryKeyGenerator.MemeTaggingData(),
        (previousData: MemeTaggingData) => {
          return {
            ...previousData,
            ugcMemes: mapCopy,
            currentMeme: mapCopy.get(keysArray[0]) as TagMemeItemData,
          };
        }
      );
    },
    [
      getMemeFromGallery,
      memeTaaggingData,
      queryClient,
      ugcProfile?.defaultPublishSections.length,
      ugcProfile?.permissions?.uploads.video,
    ]
  );

  const miscTagsToRender: CommonTags = useMemo(() => {
    if (!tagsData)
      // TODO: this case should ideally never come but need to handle in a better way
      return emptyTag;
    else {
      return tagsData.miscTags;
    }
  }, [tagsData]);

  const langTagsToRender: CommonTags = useMemo(() => {
    if (!tagsData)
      // TODO: this case should ideally never come but need to handle in a better way
      return emptyTag;
    else {
      return tagsData.languages;
    }
  }, [tagsData]);

  const invalidateQueries = useCallback(() => {
    queryClient.invalidateQueries({
      exact: true,
      queryKey: QueryKeyGenerator.MemeTaggingData(),
    });
    queryClient.setQueryData(
      QueryKeyGenerator.AllUgcTags(),
      (prev: AllUgcTagsData) => {
        if (!prev) return prev;
        const updatedSeeds = prev.categories.seeds.map((seed) => ({
          ...seed,
          groups: seed.groups.filter((group) => !group.fromSearch),
        }));

        return {
          ...prev,
          categories: {
            ...prev.categories,
            seeds: updatedSeeds,
          },
        };
      }
    );
  }, [queryClient]);

  return {
    isDataPublishable,
    removeCurrentMeme,
    addMemeToTaggingFlow,
    miscTagsToRender,
    langTagsToRender,
    invalidateQueries,
  };
};

export default useUgcTaggingHelpers;

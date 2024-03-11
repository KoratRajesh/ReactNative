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

  /**
   * Returns an array indicating the validity of each meme in the ugcMemes map for publishing.
   * If a meme is not being published to memeverse, there is no need for tagging.
   * @returns An array of booleans indicating the validity of each meme for publishing.
   */
  const getPublishableMap = useCallback(() => {
    const miscMin = tagsData?.miscTags.selectMin ?? 0;
    const categoryMin = tagsData?.categories.selectMin ?? 0;
    const langMin = tagsData?.languages.selectMin ?? 0;

    if (!memeTaaggingData) return {};

    const validityObject: { [key: number]: boolean } = {};

    memeTaaggingData.ugcMemes.forEach((meme) => {
      // if the meme is not being published to memeverse, there is no need of tagging
      if (!meme.publishSections.has(2)) {
        validityObject[meme.identifier] = meme.publishSections.size > 0;
        return;
      }

      const selectedCategoryLength = getSelectedSeedsV2(meme).length;
      const isValid =
        meme.languages.size >= langMin &&
        meme.miscTags.size >= miscMin &&
        selectedCategoryLength >= categoryMin &&
        meme.publishSections.size > 0;

      validityObject[meme.identifier] = isValid;
    });

    return validityObject;
  }, [
    memeTaaggingData,
    tagsData?.categories.selectMin,
    tagsData?.languages.selectMin,
    tagsData?.miscTags.selectMin,
  ]);

  /**
   * Determines whether the data is publishable based on the selected tags.
   *
   * @returns {boolean} True if the data is publishable, false otherwise.
   */
  const isDataPublishable = useMemo(() => {
    const validityMap = getPublishableMap();
    const validityArray = Object.values(validityMap);
    return !validityArray.includes(false);
  }, [getPublishableMap]);

  /**
   * Removes the current meme from the ugcMemes map and updates the currentMeme value.
   */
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

  /**
   * Adds or updates a meme to the tagging flow.
   *
   * @param action - Optional action to specify whether to add or update the meme.
   * @returns A Promise that resolves when the operation is complete.
   */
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

  /**
   * The miscellaneous tags to render for UGC tagging.
   * @type {CommonTags}
   */
  const miscTagsToRender: CommonTags = useMemo(() => {
    if (!tagsData)
      // TODO: this case should ideally never come but need to handle in a better way
      return emptyTag;
    else {
      return tagsData.miscTags;
    }
  }, [tagsData]);

  /**
   * langTagsToRender represents the common tags for languages used in UGC tagging.
   * It is derived from the tagsData.languages object.
   * If tagsData is not available, it returns an emptyTag.
   */
  const langTagsToRender: CommonTags = useMemo(() => {
    if (!tagsData)
      // TODO: this case should ideally never come but need to handle in a better way
      return emptyTag;
    else {
      return tagsData.languages;
    }
  }, [tagsData]);

  /**
   * Invalidates the queries related to meme tagging data and updates the query data for all UGC tags.
   */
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

  /**
   * Retrieves the total memes from the meme tagging data.
   * @returns {Array} The array of total memes.
   */
  const totalMemes = useMemo(() => {
    if (!memeTaaggingData) return [];
    return Array.from(memeTaaggingData.ugcMemes);
  }, [memeTaaggingData]);

  /**
   * tagging progress
   * a value that gives the tagging progress and tagging progress is nothing but the number of memes that are publishable out of the total memes
   * @default 10
   * returns a number between 10 and 100
   */
  const taggingProgress = useMemo(() => {
    const publishableMap = getPublishableMap();
    const publishableArray = Object.values(publishableMap);

    const totalMemes = publishableArray.length;
    const publishableMemes = publishableArray.filter((val) => val).length;

    if (publishableMemes === 0) return 10;

    return (publishableMemes / totalMemes) * 100;
  }, [getPublishableMap]);

  return {
    addMemeToTaggingFlow,
    invalidateQueries,
    getPublishableMap,
    isDataPublishable,
    langTagsToRender,
    miscTagsToRender,
    removeCurrentMeme,
    totalMemes,
    taggingProgress,
  };
};

export default useUgcTaggingHelpers;

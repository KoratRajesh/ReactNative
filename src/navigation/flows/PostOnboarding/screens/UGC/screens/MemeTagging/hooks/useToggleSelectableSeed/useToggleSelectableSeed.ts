import { useCallback } from 'react';
import * as Haptics from 'expo-haptics';

import { MemeTaggingData, TagMemeItemData, useMemeTaggingData } from '@hooks';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';

import type { CommonSeed } from '@api/v3/ugc/types';
import { Props, MapSetter } from './types';

const useToggleSelectableSeed = ({ tags, type }: Props) => {
  const queryClient = useQueryClient();
  const { data } = useMemeTaggingData();

  /**
   * It is a callback that is triggered when a seed is pressed. It handles the logic of updating the map of selected seeds based on the type of tagging and the maximum allowed selections. The updated map is then used to update the current meme data and the query data.
   */
  const onPressSeed = useCallback(
    (tag: CommonSeed) => {
      if (!data) return;

      const mapCopy = new Map(data.currentMeme[type]);
      const maxReached = mapCopy.size >= tags.selectMax;
      let updatedMapCopy: Map<number, CommonSeed> = new Map();

      if (type === 'miscTags') {
        // multiple seeds are allowed for miscTags
        const modifiedMap = multipleSetter({
          tagsMap: mapCopy,
          tag,
          maxReached,
        });
        if (!modifiedMap) return;
        updatedMapCopy = modifiedMap;
      } else {
        // single seed is allowed for languages
        updatedMapCopy = singleSetter({ tagsMap: mapCopy, tag, maxReached });
      }
      const updatedCurrentMeme: TagMemeItemData = {
        ...data.currentMeme,
        [type]: updatedMapCopy,
      };

      queryClient.setQueryData<MemeTaggingData>(
        QueryKeyGenerator.MemeTaggingData(),
        (previousData: MemeTaggingData) => {
          return {
            ...previousData,
            currentMeme: updatedCurrentMeme,
            ugcMemes: previousData.ugcMemes.set(
              updatedCurrentMeme.identifier,
              updatedCurrentMeme
            ),
          };
        }
      );
    },
    [data, queryClient, tags.selectMax, type]
  );

  /**
   Function for updating seeds map where multiple seeds are allowed. 
   */
  const multipleSetter = ({ tagsMap, tag, maxReached }: MapSetter) => {
    const mapCopy = new Map(tagsMap);

    if (!mapCopy.has(tag.tagId) && maxReached) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      return;
    }
    if (mapCopy.has(tag.tagId)) {
      mapCopy.delete(tag.tagId);
    } else {
      mapCopy.set(tag.tagId, tag);
    }

    return mapCopy;
  };

  /**
   * Function for updating seeds map where only one seed is allowed.
   */
  const singleSetter = ({ tagsMap, tag }: MapSetter) => {
    const mapCopy = new Map(tagsMap);
    if (mapCopy.has(tag.tagId)) {
      mapCopy.delete(tag.tagId);
      return mapCopy;
    }
    mapCopy.clear();
    mapCopy.set(tag.tagId, tag);

    return mapCopy;
  };

  return {
    onPressSeed,
  };
};

export default useToggleSelectableSeed;

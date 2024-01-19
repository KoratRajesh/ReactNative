import { PublishSourceSeed } from '@api/v3/ugc/types';
import type {
  LocalImageData,
  MemeTagStatus,
  TagMemeItemData,
  UgcProfileQueryData,
} from '@hooks';
import { queryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';

/**
 * Initializes the meme data with the given images.
 *
 * @param {LocalImageData[]} images - An array of local image data.
 * @return {TagMemeItemData[]} The initial meme data.
 */
export const setInitialMemeData = (
  image: LocalImageData,
  index: number
): TagMemeItemData => {
  const publishSourcesPrefill = queryClient.getQueryData<UgcProfileQueryData>(
    QueryKeyGenerator.UgcProfile()
  );
  const computePublicSources = (): Map<number, PublishSourceSeed> => {
    const mapCopy = new Map();
    if (publishSourcesPrefill) {
      publishSourcesPrefill.ugcUser.publishSourcesCard.publishSourcesPref.forEach(
        (item) => {
          if (item.isSelected) {
            mapCopy.set(item.id, item);
          }
        }
      );
    }

    return mapCopy;
  };

  return {
    local: image,
    status: 'initial' as MemeTagStatus,
    categories: new Map(),
    languages: new Map(),
    miscTags: new Map(),
    identifier: index,
    publishSources: computePublicSources(),
  };
};

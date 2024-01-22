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

  const computePublicSources = (): Set<number> => {
    const mapCopy = new Set<number>();
    if (publishSourcesPrefill) {
      publishSourcesPrefill.ugcUser.defaultPublishSections.forEach((item) => {
        mapCopy.add(item);
      });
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

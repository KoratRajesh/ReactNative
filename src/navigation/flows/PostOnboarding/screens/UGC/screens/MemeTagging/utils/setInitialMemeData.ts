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
  index: number,
  initialPublishSections?: number[]
): TagMemeItemData => {
  const publishSectionsPrefill = queryClient.getQueryData<UgcProfileQueryData>(
    QueryKeyGenerator.UgcProfile()
  );

  const computePublishSections = (): Set<number> => {
    const mapCopy = new Set<number>();
    if (publishSectionsPrefill) {
      publishSectionsPrefill.ugcUser.defaultPublishSections.forEach((item) => {
        mapCopy.add(item);
      });
    }
    if (initialPublishSections) {
      initialPublishSections.forEach((item) => {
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
    publishSections: computePublishSections(),
  };
};

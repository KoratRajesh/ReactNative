import type { LocalImageData, MemeTagStatus, TagMemeItemData } from '@hooks';

/**
 * Initializes the meme data with the given images.
 *
 * @param {LocalImageData[]} images - An array of local image data.
 * @return {TagMemeItemData[]} The initial meme data.
 */
export const setInitialMemeData = (images: LocalImageData[]) => {
  const initialMemesMap: Map<number, TagMemeItemData> = new Map();
  images.forEach((image, index) => {
    initialMemesMap.set(index, {
      isValid: false,
      local: image,
      status: 'initial' as MemeTagStatus,
      categories: new Map(),
      languages: new Map(),
      miscTags: new Map(),
      identifier: index,
    });
  });
  return initialMemesMap;
};

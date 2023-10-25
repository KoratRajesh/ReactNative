import type { LocalImageData, MemeTagStatus } from '@hooks';

/**
 * Initializes the meme data with the given images.
 *
 * @param {LocalImageData[]} images - An array of local image data.
 * @return {TagMemeItemData[]} The initial meme data.
 */
export const setInitialMemeData = (image: LocalImageData, index: number) => {
  return {
    isValid: false,
    local: image,
    status: 'initial' as MemeTagStatus,
    categories: new Map(),
    languages: new Map(),
    miscTags: new Map(),
    identifier: index,
  };
};
